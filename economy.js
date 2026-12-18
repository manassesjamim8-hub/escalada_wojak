/* economy.js — o que acontece como CONSEQUÊNCIA de jogar:
   ofensiva (escudo/ticket/marcos), primeira vitória do dia, ticket a cada 10 missões,
   aviso de “quase lá”, pontos padronizados do Fantasma e o clima visual por tier. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const todayStr = () => getTodayDateStr();
  /* ---------- Economia simplificada: XP, moedas e tickets; o resto é consequência ---------- */
  const pendingMsgs = [];
  const flush = () => pendingMsgs.splice(0).forEach((m, i) => setTimeout(() => showToast(m, 'info'), 900 + i * 700));

  // Ofensiva: a cada 7 dias seguidos vêm 1 escudo (máx. 3) e 1 ticket; marcos pagam moedas
  Hooks.on('afterRollover', (ctx) => {
    if (!ctx.changing) return;
    const s0 = ctx.streakBefore;
    state.tasks.forEach((t) => (t.subtasks || []).forEach((s) => { delete s.rewarded; }));
    if (state.streak > s0) {
      if (Math.floor(state.streak / 7) > Math.floor(s0 / 7)) {
        if ((state.shields || 0) < 3) { state.shields = (state.shields || 0) + 1; pendingMsgs.push('🛡️ ' + state.streak + ' dias seguidos! Você ganhou 1 Escudo de Ofensiva.'); }
        state.tickets = (state.tickets || 0) + 1;
        pendingMsgs.push('🎟️ Semana completa: +1 Ticket da Roleta!');
      }
      const hit = [3, 7, 14, 30, 60, 100].find((m) => state.streak >= m && s0 < m);
      if (hit) { const bonus = hit * 15; state.coins += bonus; pendingMsgs.push('🔥 Ofensiva de ' + hit + ' dias! Bônus de +' + bonus + ' 🪙'); }
    }
    saveState();
    flush();
  });

  // Consequências de concluir missões: 1ª vitória do dia, ticket a cada 10 missões, aviso de “quase lá”.
  // Também registra os pontos padronizados (sem multiplicadores) usados pelo Fantasma.
  Hooks.on('afterGrantProgress', (o) => {
    try { if (navigator.vibrate) navigator.vibrate(o && o.baseXp >= 60 ? [20, 30, 20] : 12); } catch (e) {}
    if (!o) return;
    if (!o.noPts) { state.dayPts = state.dayPts || {}; state.dayPts[todayStr()] = (state.dayPts[todayStr()] || 0) + (o.baseXp || 0); }
    if (o.isPomodoro || o.baseXp < 30) { saveState(); return; }
    const msgs = [];
    if (state.firstWinDate !== todayStr()) {
      state.firstWinDate = todayStr();
      const b = 15 + 10 * Math.min(state.streak || 0, 7);
      state.coins += b; msgs.push('🌅 Primeira vitória do dia: +' + b + ' 🪙 (cresce com a ofensiva)');
    }
    const done = state.stats.tasksDone || 0;
    if (done > 0 && done % 10 === 0 && state.lastTicketTask !== done) { state.lastTicketTask = done; state.tickets = (state.tickets || 0) + 1; msgs.push('🎟️ ' + done + ' missões concluídas: +1 Ticket da Roleta!'); }
    const need = getXPRequiredForLevel(state.level), left = need - state.xp;
    if (left <= need * 0.2) msgs.push('🔥 Falta só ' + left + ' XP para o Nv. ' + (state.level + 1) + '! Mais uma missão resolve.');
    saveState(); renderAll();
    msgs.forEach((m, i) => setTimeout(() => showToast(m, 'success'), 400 + i * 600));
  });

  /* ---------- Efeitos por tier e aviso de meta ---------- */
  Hooks.on('afterRenderHeader', () => {
    const idx = ARCHETYPES.findIndex((a) => a.id === getArchetypeForLevel(state.level).id);
    document.body.dataset.tier = String(Math.floor(idx / 4) + 1);
    let pill = $('goal-pill');
    if (!pill) { pill = document.createElement('div'); pill.id = 'goal-pill'; document.body.append(pill); }
    const need = getXPRequiredForLevel(state.level), left = need - state.xp;
    const show = left <= need * 0.25 && state.level > 0;
    pill.textContent = '⚡ ' + left + ' XP para o Nv. ' + (state.level + 1);
    pill.classList.toggle('show', show);
  });

  Hooks.on('afterInit', () => {
    flush();
    if (!state.totalXp && !state._endowed) { state._endowed = true; state.xp = Math.round(getXPRequiredForLevel(1) * 0.2); saveState(); renderAll(); } // progresso inicial dá impulso
  });
})();
