/* tasks.js — Ações de missões e recorrência.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   6. TASK MANAGEMENT ACTIONS
   ========================================================================= */
function toggleTaskComplete(taskId, event) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;

  if (task.completed) {
    showToast('🛡️ Esta missão já foi concluída e recompensada hoje.', 'info');
    return;
  }

  if (!isDueToday(task)) {
    sfx.playError();
    showToast('📅 Esta missão está agendada para outro dia: ' + repeatLabel(task) + '.', 'info');
    return;
  }

  const now = Date.now();
  if (now - lastTaskActionTime < 3000) {
    sfx.playError();
    saveState();
    renderHeaderAndCharacter();
    showToast('🛡️ Calma! Aguarde alguns segundos entre uma missão e outra.', 'error');
    return;
  }

  const createdAt = task.createdAt || (now - 120000);
  const minSeconds = (task.difficulty === 'dificil' || task.difficulty === 'epica') ? 60 : 30;
  const elapsedSec = Math.floor((now - createdAt) / 1000);
  if (elapsedSec < minSeconds) {
    sfx.playError();
    const remaining = minSeconds - elapsedSec;
    showToast(`🛡️ Anti-Burla: Execute a tarefa na vida real! Libera em ${remaining}s.`, 'error');
    return;
  }

  if (task.subtasks && task.subtasks.length > 0 && task.subtasks.some(st => !st.done)) {
    sfx.playError();
    showToast('📋 Conclua todas as subtarefas desta missão antes de finalizá-la!', 'info');
    return;
  }

  lastTaskActionTime = now;
  task.completed = true;
  state.stats.tasksDone += 1;
  state.completedTodayCount += 1;

  const today = getTodayDateStr();
  state.activityLog[today] = (state.activityLog[today] || 0) + 1;

  const diff = DIFFICULTY_CONFIG[task.difficulty] || DIFFICULTY_CONFIG.media;
  const rect = event?.currentTarget?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top : window.innerHeight / 2;

  grantProgress({
    baseXp: diff.xp,
    baseCoins: diff.coins,
    category: task.category,
    bossDamage: diff.dmg,
    eventX: x,
    eventY: y
  });

  if (state.stake && state.stake.date === today && !state.stake.resolved && isPlannedForStake(task)) {
    state.stake.done = (state.stake.done || 0) + 1;
    if (state.stake.done >= state.stake.targetTasks) {
      state.stake.resolved = true;
      const payout = stakePayout(state.stake.amount);
      state.coins += payout;
      launchConfetti(60);
      showToast(`🤝 CONTRATO CUMPRIDO! Você ganhou +${payout} moedas.`, 'success');
    }
    saveState();
    renderHeaderAndCharacter();
  }
}

function deleteTask(taskId) {
  state.tasks = state.tasks.filter(t => t.id !== taskId);
  sfx.playClick();
  saveState();
  renderTasks();
}

function setTaskFilter(filter) {
  currentTaskFilter = filter;
  sfx.playClick();
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.dataset.filter === filter) {
      btn.className = 'filter-btn px-3 py-1.5 rounded-xl text-xs font-bold transition bg-indigo-600 text-white shrink-0';
    } else {
      btn.className = 'filter-btn px-3 py-1.5 rounded-xl text-xs font-bold transition bg-slate-800/80 text-slate-300 hover:bg-slate-700 shrink-0';
    }
  });
  renderTasks();
}
