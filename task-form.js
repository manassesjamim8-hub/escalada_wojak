/* task-form.js — formulário de missões: subtarefas (Enter adiciona), repetição por dias da semana
   e a decoração da lista (barra de progresso, “＋ subtarefa”, missões fora do dia apagadas). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  /* ---------- Subtarefas: Enter adiciona, não envia ---------- */
  let pendingSubs = [];
  const MAX_SUBS = 8;

  function renderChips() {
    const box = $('sub-chips');
    if (!box) return;
    box.innerHTML = '';
    pendingSubs.forEach((t, i) => {
      const chip = document.createElement('span');
      chip.className = 'sub-chip';
      const label = document.createElement('span');
      label.textContent = t;
      const rm = document.createElement('button');
      rm.type = 'button';
      rm.textContent = '×';
      rm.setAttribute('aria-label', 'Remover subtarefa ' + t);
      rm.onclick = () => { pendingSubs.splice(i, 1); renderChips(); $('task-subtasks-input').focus(); };
      chip.append(label, rm);
      box.append(chip);
    });
    const n = $('sub-count');
    if (n) n.textContent = pendingSubs.length + '/' + MAX_SUBS;
  }

  function commitSub() {
    const inp = $('task-subtasks-input');
    inp.value.split(',').map((s) => s.trim()).filter(Boolean).forEach((t) => {
      if (pendingSubs.length >= MAX_SUBS) { showToast('Limite de ' + MAX_SUBS + ' subtarefas por missão.', 'info'); return; }
      if (!pendingSubs.includes(t)) pendingSubs.push(t.slice(0, 80));
    });
    inp.value = '';
    sfx.playClick();
    renderChips();
  }

  const subInput = $('task-subtasks-input');
  if (subInput) {
    subInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); commitSub(); }
      else if (e.key === 'Backspace' && !subInput.value && pendingSubs.length) { pendingSubs.pop(); renderChips(); }
    });
    subInput.addEventListener('input', () => { if (subInput.value.includes(',')) commitSub(); });
  }
  const addBtn = $('sub-add-btn');
  if (addBtn) addBtn.onclick = () => { commitSub(); subInput.focus(); };

  window.handleAddTask = function (e) {
    e.preventDefault();
    if (subInput.value.trim()) commitSub();
    const titleEl = $('task-title-input');
    const title = titleEl.value.trim();
    if (!title) return;
    if (state.tasks.some((t) => !t.completed && t.title.toLowerCase() === title.toLowerCase())) {
      sfx.playError();
      showToast('🛡️ Já existe uma missão ativa com esse nome.', 'error');
      return;
    }
    const rep = repeatFromForm();
    if (!rep) return;                      // dias específicos sem nenhum dia marcado
    const diff = $('task-difficulty-input').value;
    const nowTs = Date.now();
    const task = {
      id: 'task_' + nowTs, title,
      category: $('task-category-input').value, difficulty: diff, type: rep.type, ...(rep.days ? { days: rep.days } : {}),
      completed: false, createdAt: nowTs, born: nowTs,
      subtasks: pendingSubs.map((text) => ({ text, done: false }))
    };
    state.tasks.unshift(task);
    titleEl.value = '';
    resetRepeatForm();
    pendingSubs = [];
    renderChips();
    sfx.playClick();
    saveState();
    renderTasks();
    Hooks.run('afterTaskCreated', task);
    const wait = (diff === 'dificil' || diff === 'epica') ? 60 : 30;
    showToast('⚔️ Missão criada! Libera para concluir em ' + wait + 's.', 'info');
    titleEl.focus();
  };

  // Corrige exploit: marcar/desmarcar subtarefa repetidamente rendia XP infinito
  window.toggleSubtask = function (taskId, i) {
    const t = state.tasks.find((x) => x.id === taskId);
    if (!t || t.completed || !t.subtasks[i]) return;
    const st = t.subtasks[i];
    st.done = !st.done;
    sfx.playClick();
    if (st.done && !st.rewarded && !st.late) {
      st.rewarded = true;
      grantProgress({ baseXp: 10, baseCoins: 5, category: t.category, bossDamage: 20 });
    }
    saveState();
    renderTasks();
  };

  // Barra de progresso + campo "adicionar subtarefa" em missões existentes
  let keepId = null;
  Hooks.on('beforeRenderTasks', () => { const f = document.activeElement; keepId = f && f.dataset ? f.dataset.addsub : null; });
  Hooks.on('afterRenderTasks', () => {
    document.querySelectorAll('#tasks-list-container button[onclick^="toggleTaskComplete"]').forEach((btn) => {
      const m = btn.getAttribute('onclick').match(/'([^']+)'/);
      const t = m && state.tasks.find((x) => x.id === m[1]);
      const body = btn.nextElementSibling;
      if (!t || !body) return;
      const subs = t.subtasks || [];
      if (subs.length) {
        const d = subs.filter((s) => s.done).length;
        const bar = document.createElement('div');
        bar.className = 'sub-progress';
        bar.title = d + ' de ' + subs.length + ' subtarefas';
        bar.innerHTML = '<i style="width:' + Math.round((d / subs.length) * 100) + '%"></i>';
        body.append(bar);
      }
      if (!t.completed) {
        const inp = document.createElement('input');
        inp.className = 'sub-inline';
        inp.placeholder = '＋ subtarefa (Enter adiciona)';
        inp.maxLength = 80;
        inp.dataset.addsub = t.id;
        inp.title = 'Subtarefas adicionadas depois não rendem XP extra, mas contam para concluir a missão.';
        inp.onkeydown = (ev) => {
          if (ev.key !== 'Enter') return;
          ev.preventDefault(); ev.stopPropagation();
          const v = inp.value.trim();
          if (!v) return;
          if (t.subtasks.length >= 12) { showToast('Limite de 12 subtarefas por missão.', 'info'); return; }
          t.subtasks.push({ text: v, done: false, late: true });
          saveState(); renderTasks();
          const again = document.querySelector('[data-addsub="' + t.id + '"]');
          if (again) again.focus();
        };
        body.append(inp);
        if (keepId === t.id) inp.focus();
      }
    });
    dimOffDays();
  });

  /* ---------- Repetição (dias da semana) no formulário e na lista ---------- */
  const WEEKDAYS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
  const nextDue = (t) => { for (let i = 1; i <= 7; i++) { const d = (todayWeekday() + i) % 7; if (!Array.isArray(t.days) || t.days.includes(d)) return i === 1 ? 'amanhã' : WEEKDAYS[d]; } return ''; };

  window.repeatFromForm = function () {
    const v = $('task-type-input').value;
    if (v === 'unica') return { type: 'unica' };
    if (v === 'diaria') return { type: 'diaria' };
    if (v === 'uteis') return { type: 'diaria', days: [0, 1, 2, 3, 4] };
    if (v === 'fds') return { type: 'diaria', days: [5, 6] };
    const days = [...document.querySelectorAll('#repeat-days button.on')].map((b) => +b.dataset.d);
    if (!days.length) { sfx.playError(); showToast('📅 Marque pelo menos um dia da semana.', 'error'); return null; }
    return { type: 'diaria', days };
  };
  window.resetRepeatForm = function () { document.querySelectorAll('#repeat-days button').forEach((b) => b.classList.remove('on')); };

  const typeSel = $('task-type-input'), repBox = $('repeat-days');
  if (typeSel && repBox) {
    typeSel.addEventListener('change', () => repBox.classList.toggle('hidden', typeSel.value !== 'custom'));
    repBox.addEventListener('click', (e) => { const b = e.target.closest('button[data-d]'); if (b) { b.classList.toggle('on'); sfx.playClick(); } });
  }

  // missões que não são do dia aparecem apagadas na lista
  function dimOffDays() {
    document.querySelectorAll('#tasks-list-container button[onclick^="toggleTaskComplete"]').forEach((btn) => {
      const m = btn.getAttribute('onclick').match(/'([^']+)'/);
      const t = m && state.tasks.find((x) => x.id === m[1]);
      if (!t || isDueToday(t)) return;
      const row = btn.closest('.group'), body = btn.nextElementSibling;
      if (row) row.classList.add('task-off');
      if (body) { const n = document.createElement('p'); n.className = 'task-off-note'; n.textContent = '📅 Volta ' + nextDue(t) + '.'; body.append(n); }
    });
  }

  Hooks.on('afterInit', renderChips);
})();
