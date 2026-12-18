/* pomodoro.js — Temporizador de foco (Pomodoro) com chuva ambiente.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   8. INTEGRATED POMODORO FOCUS TIMER + RAIN AMBIENT
   ========================================================================= */
let pomodoroSeconds = 25 * 60;
let pomodoroInterval = null;

function toggleRainAmbient() {
  const active = sfx.toggleRain();
  const btn = document.getElementById('rain-ambient-btn');
  if (btn) {
    btn.className = active
      ? 'p-2 rounded-xl bg-cyan-500/25 border border-cyan-400 text-cyan-200 text-xs transition animate-pulse'
      : 'p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs transition';
  }
  showToast(active ? '🌧️ Som de chuva ambiente ativado.' : '🔇 Som de chuva silenciado.', 'info');
}

function switchHubPanel(panelId) {
  sfx.playClick();
  document.querySelectorAll('.hub-panel').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById(`hub-panel-${panelId}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.hub-tab-btn').forEach(btn => {
    if (btn.dataset.hub === panelId) {
      btn.className = 'hub-tab-btn py-2 px-1.5 rounded-xl text-[11px] font-extrabold bg-indigo-600 text-white transition flex items-center justify-center gap-1';
    } else {
      btn.className = 'hub-tab-btn py-2 px-1.5 rounded-xl text-[11px] font-extrabold text-slate-400 hover:text-white transition flex items-center justify-center gap-1';
    }
  });
}

function updatePomodoroDisplay() {
  const mins = String(Math.floor(pomodoroSeconds / 60)).padStart(2, '0');
  const secs = String(pomodoroSeconds % 60).padStart(2, '0');
  const formatted = `${mins}:${secs}`;
  const disp = document.getElementById('pomodoro-display');
  if (disp) disp.textContent = formatted;

  const floatPill = document.getElementById('floating-pomo-pill');
  const floatTime = document.getElementById('floating-pomo-time');
  if (floatPill && floatTime) {
    if (pomodoroInterval || pomodoroSeconds < 25 * 60) {
      floatPill.classList.remove('hidden');
      floatPill.classList.add('flex');
      floatTime.textContent = formatted;
    } else {
      floatPill.classList.add('hidden');
      floatPill.classList.remove('flex');
    }
  }
}

function togglePomodoro() {
  const btn = document.getElementById('pomodoro-start-btn');
  const status = document.getElementById('pomodoro-status');
  sfx.playClick();

  if (pomodoroInterval) {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
    btn.textContent = '▶ Retomar';
    status.textContent = 'Sessão pausada. Volte ao foco quando estiver pronto.';
    updatePomodoroDisplay();
  } else {
    btn.textContent = '⏸ Pausar';
    status.textContent = '🔥 Modo Foco ativo! Não abra redes sociais...';
    updatePomodoroDisplay();
    pomodoroInterval = setInterval(() => {
      pomodoroSeconds -= 1;
      updatePomodoroDisplay();
      if (pomodoroSeconds <= 0) {
        clearInterval(pomodoroInterval);
        pomodoroInterval = null;
        pomodoroSeconds = 25 * 60;
        updatePomodoroDisplay();
        btn.textContent = '▶ Focar';
        status.textContent = '✅ Ciclo concluído! +120 XP e +60 moedas creditadas!';
        grantProgress({ baseXp: 120, baseCoins: 60, category: 'intelecto', bossDamage: 200, isPomodoro: true });
        showToast('⏱️ Sessão Pomodoro de 25min concluída! +120 XP!', 'success');
      }
    }, 1000);
  }
}

function resetPomodoro() {
  if (pomodoroInterval) {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
  }
  pomodoroSeconds = 25 * 60;
  updatePomodoroDisplay();
  document.getElementById('pomodoro-start-btn').textContent = '▶ Focar';
  document.getElementById('pomodoro-status').textContent = 'Timer resetado. Pronto para um novo ciclo.';
  sfx.playClick();
}
