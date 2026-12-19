/* today.js — cartão “Hoje”: plano de até 3 missões do dia (a recorrência vive no núcleo e no task-form.js). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const WEEKDAYS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
  const dow = todayWeekday;
  const today = () => getTodayDateStr();

  /* ---------- sugestões de hábitos (usadas aqui e no tutorial) ---------- */
  window.HABIT_SUGGESTIONS = [
    { icon: '💧', t: 'Beber 2 litros de água', cat: 'aura', diff: 'facil' },
    { icon: '🛏️', t: 'Arrumar a cama', cat: 'aura', diff: 'facil' },
    { icon: '🚶', t: 'Caminhar 20 minutos', cat: 'shape', diff: 'facil' },
    { icon: '🏋️', t: 'Treinar 30 a 45 minutos', cat: 'shape', diff: 'media' },
    { icon: '📚', t: 'Ler 10 páginas', cat: 'intelecto', diff: 'facil' },
    { icon: '🧠', t: 'Estudar 1 hora sem celular', cat: 'intelecto', diff: 'media' },
    { icon: '💰', t: 'Anotar os gastos do dia', cat: 'grind', diff: 'facil' },
    { icon: '😴', t: 'Dormir antes da meia-noite', cat: 'aura', diff: 'media' }
  ];

  /* ---------- cartão Hoje ---------- */
  let pickerOpen = false, firstRender = true, open = false;
  try { open = localStorage.getItem('wojak-hoje') === '1'; } catch (e) {}
  const dash = $('tab-dashboard'), strip = $('boss-strip');
  let card = $('today-card');
  if (!card && dash) {
    card = document.createElement('section');
    card.id = 'today-card'; card.className = 'today-card'; card.setAttribute('aria-label', 'Plano de hoje');
    if (strip) strip.after(card); else dash.prepend(card);
  }

  const lockLeft = (t) => {
    const min = (t.difficulty === 'dificil' || t.difficulty === 'epica') ? 60 : 30;
    return Math.max(0, min - Math.floor((Date.now() - (t.createdAt || Date.now() - 120000)) / 1000));
  };
  const byId = (id) => state.tasks.find((t) => t.id === id);

  function candidates(p) { return state.tasks.filter((t) => !t.completed && isDueToday(t) && !p.ids.includes(t.id)); }
  function fill(p) {
    const c = candidates(p).sort((a, b) => ((b.type === 'diaria') - (a.type === 'diaria')) || ((a.born || a.createdAt || 0) - (b.born || b.createdAt || 0)));
    while (p.ids.length < 3 && c.length) p.ids.push(c.shift().id);
  }
  function ensurePlan() {
    let p = state.todayPlan;
    if (!p || p.date !== today()) {
      const carry = ((p && p.ids) || []).filter((id) => { const t = byId(id); return t && !t.completed && isDueToday(t); });
      p = state.todayPlan = { date: today(), ids: carry.slice(0, 3), celebrated: false };
      fill(p);
      saveState();
    }
    p.ids = p.ids.filter((id) => { const t = byId(id); return t && isDueToday(t); });
    return p;
  }

  function row(t) {
    const cat = CATEGORY_CONFIG[t.category] || CATEGORY_CONFIG.aura, diff = DIFFICULTY_CONFIG[t.difficulty] || DIFFICULTY_CONFIG.media;
    const subs = (t.subtasks || []), sd = subs.filter((s) => s.done).length, lock = t.completed ? 0 : lockLeft(t);
    return '<div class="td-row' + (t.completed ? ' done' : '') + '">' +
      '<button type="button" class="td-check" onclick="toggleTaskComplete(\'' + t.id + '\', event)" aria-label="' + (t.completed ? 'Missão concluída' : 'Concluir missão') + '">✓</button>' +
      '<div class="td-main"><span class="td-title">' + escapeHTML(t.title) + '</span><small>' + cat.icon + ' ' + cat.label + ' · +' + diff.xp + ' XP' + (subs.length ? ' · ' + sd + '/' + subs.length + ' subtarefas' : '') + (t.type === 'diaria' ? ' · 🔄' : '') + '</small></div>' +
      (lock ? '<span class="td-lock" title="Anti-spam: libera em instantes">🔒 ' + lock + 's</span>' : '') +
      '<button type="button" class="td-x" onclick="todayRemove(\'' + t.id + '\')" aria-label="Tirar do plano de hoje">×</button></div>';
  }

  window.renderToday = function () {
    if (!card) return;
    const p = ensurePlan();
    const items = p.ids.map(byId).filter(Boolean);
    const done = items.filter((t) => t.completed).length, total = items.length;
    const cands = candidates(p), d = new Date();
    let html = '<button type="button" class="td-head" onclick="todayToggle()" aria-expanded="' + open + '"><div><b>📅 Hoje</b><small>' + WEEKDAYS[dow()] + ', ' + d.getDate() + ' de ' + MONTHS[d.getMonth()] + '</small></div>' +
      '<span class="td-count" aria-live="polite">' + done + '/' + (total || 3) + '</span><span class="td-chev" aria-hidden="true">' + (open ? '▴' : '▾') + '</span></button>' +
      '<div class="td-bar"><i style="width:' + (total ? Math.round((done / total) * 100) : 0) + '%"></i></div>';
    if (open) {
    html += items.map(row).join('');
    if (total < 3 && cands.length) {
      html += '<button type="button" class="td-add" onclick="todayPicker()">＋ Escolher missão do dia (' + (3 - total) + ' vaga' + (3 - total > 1 ? 's' : '') + ')</button>';
      if (pickerOpen) html += '<div class="td-picker">' + cands.slice(0, 8).map((t) => '<button type="button" onclick="todayAdd(\'' + t.id + '\')">' + escapeHTML(t.title) + '</button>').join('') + '</div>';
    }
    if (!state.tasks.length || (!items.length && !cands.length)) {
      html += '<p class="td-empty">Nada planejado para hoje. Comece com um hábito:</p><div class="td-quick">' +
        HABIT_SUGGESTIONS.slice(0, 4).map((s, i) => '<button type="button" onclick="todayQuickAdd(' + i + ')">' + s.icon + ' ' + s.t + '</button>').join('') + '</div>';
    }
    if (total && done === total) html += '<p class="td-win">🏆 Dia vencido! Todas as missões de hoje cumpridas.</p>';
    else if (total) html += '<p class="td-hint">Faça de verdade, depois marque. Faltam ' + (total - done) + ' para vencer o dia.</p>';
    }
    card.innerHTML = html;

    if (total && done === total && !p.celebrated) {
      p.celebrated = true; saveState();
      if (!firstRender) { launchConfetti(90); sfx.playRareWin(); showToast('🏆 Dia vencido! Você cumpriu tudo o que planejou para hoje.', 'success'); }
    }
    firstRender = false;
  };

  window.todayToggle = function () { open = !open; try { localStorage.setItem('wojak-hoje', open ? '1' : '0'); } catch (e) {} renderToday(); };

  // missão nova que é do dia entra sozinha no plano quando há vaga
  function autoAdd(task) {
    if (!task || !isDueToday(task)) return;
    const p = ensurePlan();
    if (p.ids.length < 3 && !p.ids.includes(task.id)) p.ids.push(task.id);
  }
  Hooks.on('afterTaskCreated', (task) => { autoAdd(task); saveState(); renderToday(); });

  window.todayRemove = function (id) { const p = ensurePlan(); p.ids = p.ids.filter((x) => x !== id); sfx.playClick(); saveState(); renderToday(); };
  window.todayAdd = function (id) { const p = ensurePlan(); if (p.ids.length < 3 && !p.ids.includes(id)) p.ids.push(id); pickerOpen = false; sfx.playClick(); saveState(); renderToday(); };
  window.todayPicker = function () { pickerOpen = !pickerOpen; sfx.playClick(); renderToday(); };
  window.todayQuickAdd = function (i) {
    const s = HABIT_SUGGESTIONS[i]; if (!s) return;
    const now = Date.now();
    state.tasks.unshift({ id: 'task_' + now, title: s.t, category: s.cat, difficulty: s.diff, type: 'diaria', completed: false, createdAt: now, born: now, subtasks: [] });
    autoAdd(state.tasks[0]);
    sfx.playClick(); saveState(); renderAll();
    showToast('✅ Missão criada! Ela libera em 30 s: faça de verdade e depois marque.', 'info');
  };

  Hooks.on('afterRender', renderToday);
  setInterval(() => { if (document.querySelector('.td-lock')) renderToday(); }, 1000);   // contagem do anti-spam
})();
