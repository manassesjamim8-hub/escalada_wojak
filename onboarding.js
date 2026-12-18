/* onboarding.js — tutorial de ~30 segundos na primeira abertura (3 telas, pulável).
   1) Boas-vindas + nome  2) Escolha de 1 a 3 hábitos  3) Como você evolui.
   “Rever tutorial” (Configurações) mostra só as telas 1 e 3, sem criar nada. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const MAX_HABITS = 3;
  let ov = null, step = 0, replay = false, name = '', picked = new Set(), custom = [];

  const hasProgress = () => (state.stats.tasksDone > 0 || state.level > 1 || state.totalXp > 0 ||
    Object.keys(state.activityLog || {}).length > 0 || state.tasks.some((t) => t.completed));

  const steps = () => (replay ? ['welcome', 'evolve'] : ['welcome', 'habits', 'evolve']);
  const habitCount = () => picked.size + custom.length;

  function bodyHTML(kind) {
    if (kind === 'welcome') {
      return '<img class="onb-card" src="img/cards/chorume.webp" alt="Card do nível 1: Chorume" onerror="this.remove()">' +
        '<h2 id="onb-title">A Grande Escalada do Wojak</h2>' +
        '<p>Você está no <b>fundo do poço</b>. <i>“O fundo do poço tem porão.”</i> Cada missão que você cumprir <b>de verdade</b> te tira de lá, e o seu card evolui junto.</p>' +
        (replay ? '' : '<label class="onb-field">Como devemos te chamar?<input id="onb-name" maxlength="22" autocomplete="off" value="' + escapeHTML(name) + '" placeholder="Seu apelido"></label>');
    }
    if (kind === 'habits') {
      const chips = HABIT_SUGGESTIONS.map((s, i) => '<button type="button" class="onb-chip' + (picked.has(i) ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + picked.has(i) + '">' + s.icon + ' ' + s.t + '</button>').join('');
      const cust = custom.map((c, i) => '<button type="button" class="onb-chip on" data-c="' + i + '" aria-pressed="true">✏️ ' + escapeHTML(c) + ' ×</button>').join('');
      return '<h2 id="onb-title">Escolha seus primeiros hábitos</h2>' +
        '<p>De 1 a ' + MAX_HABITS + '. Eles viram missões que se repetem todo dia. Você muda tudo depois.</p>' +
        '<div class="onb-chips">' + chips + cust + '</div>' +
        '<div class="onb-custom"><input id="onb-custom" maxlength="60" autocomplete="off" placeholder="Ou escreva o seu…"><button type="button" id="onb-add">Adicionar</button></div>' +
        '<p class="onb-count" id="onb-count">' + habitCount() + '/' + MAX_HABITS + ' escolhidos</p>' +
        '<p class="onb-note">⏱️ Cada missão libera 30 s depois de criada (anti-spam). Faça de verdade, depois marque.</p>';
    }
    const shown = ARCHETYPES.slice(0, 3).concat(ARCHETYPES[ARCHETYPES.length - 1]);
    const strip = shown.map((a, i) => '<figure class="onb-lv' + (i === 0 ? ' cur' : '') + '"><img src="img/cards/' + a.id + '.webp" alt="" onerror="this.style.visibility=\'hidden\'"><figcaption>' + (i === 0 ? 'Você está aqui' : 'Nv. ' + a.minLevel) + '</figcaption></figure>' + (i < shown.length - 1 ? '<span class="onb-arrow">›</span>' : '')).join('');
    return '<h2 id="onb-title">Como você evolui</h2><div class="onb-strip">' + strip + '</div>' +
      '<ul class="onb-list"><li>✅ <b>Cumpra missões reais:</b> elas rendem XP e moedas.</li>' +
      '<li>🃏 <b>Seu card evolui</b> a cada faixa de nível, de Chorume até Singularidade (nível ' + ARCHETYPES[ARCHETYPES.length - 1].minLevel + ').</li>' +
      '<li>👹 <b>Meta da semana:</b> derrote o chefe até domingo.</li>' +
      '<li>🎟️ Ganhe tickets e gire a <b>roleta de relíquias</b>.</li></ul>';
  }

  function render(focusTitle) {
    const list = steps(), kind = list[step], last = step === list.length - 1;
    $('onb-body').innerHTML = bodyHTML(kind);
    $('onb-dots').innerHTML = list.map((_, i) => '<i class="' + (i === step ? 'on' : '') + '"></i>').join('');
    $('onb-back').style.visibility = step === 0 ? 'hidden' : 'visible';
    const next = $('onb-next');
    next.textContent = last ? (replay ? 'Entendi' : 'Começar a escalada') : 'Continuar';
    next.disabled = kind === 'habits' && habitCount() < 1;
    const title = $('onb-title');
    if (focusTitle && title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
  }

  function addCustom() {
    const inp = $('onb-custom'), v = inp ? inp.value.trim() : '';
    if (!v) return;
    if (habitCount() >= MAX_HABITS) { showToast('Máximo de ' + MAX_HABITS + ' hábitos para começar.', 'info'); return; }
    if (!custom.includes(v)) custom.push(v.slice(0, 60));
    render(false);
  }

  function finish(skipped) {
    if (!replay) {
      const nm = ($('onb-name') ? $('onb-name').value : name).trim();
      if (nm) state.username = nm.slice(0, 22);
      if (!skipped && habitCount() > 0) {
        const seed = ['t1', 't2', 't3', 't4'];     // missões de exemplo intocadas saem
        state.tasks = state.tasks.filter((t) => !(seed.includes(t.id) && !t.completed && (t.subtasks || []).every((s) => !s.done)));
        const now = Date.now();
        const made = [...picked].sort().map((i) => HABIT_SUGGESTIONS[i]).map((s) => ({ title: s.t, category: s.cat, difficulty: s.diff }))
          .concat(custom.map((t) => ({ title: t, category: 'aura', difficulty: 'facil' })));
        made.forEach((m, i) => state.tasks.unshift({ id: 'task_' + now + '_' + i, title: m.title, category: m.category, difficulty: m.difficulty, type: 'diaria', completed: false, createdAt: now, born: now, subtasks: [] }));
        state.todayPlan = null;
      }
      state.onboarded = true;
      saveState();
      renderAll();
      if (!skipped) { launchConfetti(70); sfx.playRareWin(); showToast('🧗 Escalada iniciada! Suas missões liberam em 30 s: faça de verdade, depois marque.', 'success'); }
    }
    close();
  }

  function close() {
    if (!ov) return;
    document.removeEventListener('keydown', onKey, true);
    ov.remove(); ov = null;
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(true); return; }
    if (e.key === 'Enter' && e.target && e.target.id === 'onb-custom') { e.preventDefault(); addCustom(); return; }
    if (e.key === 'Enter' && e.target && e.target.id === 'onb-name') { e.preventDefault(); $('onb-next').click(); return; }
    if (e.key === 'Tab' && ov) {                            // mantém o foco dentro do tutorial
      const f = [...ov.querySelectorAll('button:not([disabled]),input')].filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }

  window.openOnboarding = function (opts) {
    if (ov) return;
    replay = !!(opts && opts.replay); step = 0; picked = new Set(); custom = []; name = replay ? '' : (state.username && state.username !== 'Guerreiro_Anon' ? state.username : '');
    try { closeSettingsModal(); } catch (e) {}
    ov = document.createElement('div');
    ov.id = 'onb-ov'; ov.className = 'chest-overlay onb-ov';
    ov.innerHTML = '<div class="onb" role="dialog" aria-modal="true" aria-labelledby="onb-title"><button type="button" class="onb-skip" id="onb-skip">' + (replay ? 'Fechar' : 'Pular') + '</button>' +
      '<div id="onb-body"></div><div class="onb-foot"><div class="onb-dots" id="onb-dots" aria-hidden="true"></div>' +
      '<div class="onb-btns"><button type="button" id="onb-back" class="onb-back">Voltar</button><button type="button" id="onb-next" class="chest-btn onb-next">Continuar</button></div></div></div>';
    document.body.append(ov);
    document.addEventListener('keydown', onKey, true);
    ov.addEventListener('click', (e) => {
      const t = e.target;
      if (t.id === 'onb-skip') return finish(true);
      if (t.id === 'onb-back') { if ($('onb-name')) name = $('onb-name').value; step = Math.max(0, step - 1); return render(true); }
      if (t.id === 'onb-next') {
        if ($('onb-name')) name = $('onb-name').value;
        if (step >= steps().length - 1) return finish(false);
        step += 1; sfx.playClick(); return render(true);
      }
      if (t.id === 'onb-add') return addCustom();
      const chip = t.closest('.onb-chip');
      if (chip) {
        if (chip.dataset.c !== undefined) custom.splice(+chip.dataset.c, 1);
        else { const i = +chip.dataset.i; if (picked.has(i)) picked.delete(i); else if (habitCount() < MAX_HABITS) picked.add(i); else showToast('Máximo de ' + MAX_HABITS + ' hábitos para começar.', 'info'); }
        sfx.playClick(); render(false);
      }
    });
    render(true);
  };

  Hooks.on('afterInit', () => {
    if (!state.onboarded) {
      if (hasProgress()) { state.onboarded = true; saveState(); }
      else setTimeout(() => openOnboarding(), 500);
    }
  });
})();
