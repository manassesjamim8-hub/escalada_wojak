/* profile.js — perfil em abas (Visão geral, Atributos, Atividade, Troféus, Coleção) + diagnóstico satírico */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const TABS = [['visao', '🧭 Visão geral'], ['card', '🃏 Meu Card'], ['attr', '📊 Atributos'], ['ativ', '📅 Atividade'], ['troph', '🏅 Conquistas'], ['col', '🎒 Coleção']];
  const CAPTION = {
    chorume: 'it’s over.', cafe: 'só mais um café…', madrugada: 'dá pena, mano', amanhecer: 'tá bom, cara?', rotina: 'a gente vai conseguir?',
    sol: 'NPC feliz detectado', zen: 'o pessimista virou otimista', dopamina: 'trabalho, logo existo', engenheiro: 'foco profundo > sono profundo',
    boleto: 'boleto? eu enfrento.', academia: 'gigachad em construção', estoico: 'lembra que vai morrer, mano', erudito: 'eu li 3 livros',
    oraculo: 'eu vejo o padrão', chad: 'sim.', imperador: 'ave eu', cripto: 'vamos todos conseguir (talvez)', arquiteto: 'acorda, anônimo',
    monge: 'pessimista? nunca ouvi falar', singularidade: 'vamos TODOS conseguir'
  };
  const JOKES = [
    'Seu Wojak interior pediu para avisar: “it’s over” é só uma fase.', 'Estudos mostram que 9 em 10 doomers viram bloomers depois da terceira missão.',
    'Hoje você é o NPC que decidiu virar protagonista.', 'Doomscroll não conta como cardio.', 'O Chad não nasceu Chad: ele só marcou o checklist ontem.',
    'Zero dopamina barata, 100% dopamina de boleto pago.'
  ];
  let activePanel = 'visao';

  function build() {
    const sec = $('tab-perfil');
    if (!sec || sec.dataset.pro || !$('profile-big-avatar')) return;
    const hero = $('profile-big-avatar').closest('.glass-card');
    const kpi = $('stat-tasks-done').closest('.grid');
    const heat = $('github-heatmap-grid').closest('.glass-card');
    const troph = $('achievements-grid') ? $('achievements-grid').closest('.glass-card') : null;
    if (!hero || !kpi || !heat) return;
    sec.dataset.pro = '1';
    hero.classList.add('prof-hero');
    const bar = document.createElement('div');
    bar.className = 'prof-tabs'; bar.setAttribute('role', 'tablist');
    bar.innerHTML = TABS.map(([k, l]) => `<button type="button" role="tab" data-pp="${k}">${l}</button>`).join('');
    const mk = (k) => { const d = document.createElement('div'); d.className = 'prof-panel'; d.id = 'pp-' + k; d.setAttribute('role', 'tabpanel'); return d; };
    const P = Object.fromEntries(TABS.map(([k]) => [k, mk(k)]));
    P.visao.append(kpi); P.visao.insertAdjacentHTML('beforeend', '<div id="pf-diag"></div>');
    P.attr.innerHTML = '<div id="pf-attr"></div>';
    P.ativ.append(heat); if (troph) P.troph.append(troph);
    P.col.innerHTML = '<div id="pf-col"></div>';
    P.card.innerHTML = '<div id="pf-card"></div>';
    hero.after(bar);
    let anchor = bar; Object.values(P).forEach((p) => { anchor.after(p); anchor = p; });
    bar.addEventListener('click', (e) => { const b = e.target.closest('[data-pp]'); if (b) { activePanel = b.dataset.pp; sfx.playClick(); show(); } });
  }

  function show() {
    document.querySelectorAll('.prof-tabs [data-pp]').forEach((b) => { const on = b.dataset.pp === activePanel; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    TABS.forEach(([k]) => { const p = $('pp-' + k); if (p) p.hidden = k !== activePanel; });
  }

  const pct = (v) => Math.max(0, Math.min(100, Math.round(v)));

  function fill() {
    const arch = getArchetypeForLevel(state.level);
    const idx = ARCHETYPES.findIndex((a) => a.id === arch.id);
    const d = $('pf-diag');
    if (d) {
      const jokeIdx = (new Date().getDate() + state.level) % JOKES.length;
      const over = Math.max(0, 100 - state.level), back = Math.min(100, state.level);
      d.innerHTML = `<div class="glass-card rounded-3xl border border-slate-800 p-4 sm:p-5 mt-4 diag">
        <img class="diag-img" src="img/cards/${arch.id}.webp" alt="${arch.name}" onerror="this.remove()"/>
        <div><h3 class="font-display font-extrabold text-lg text-white">🩺 Diagnóstico do Wojak</h3>
        <p class="text-xs text-slate-400 mb-3">Laudo 100% sério, assinado pelo Dr. Doomer.</p>
        <div class="diag-meter"><span>it’s over</span><div><i style="width:${over}%;background:#f43f5e"></i></div><b>${over}%</b></div>
        <div class="diag-meter"><span>voltamos com tudo</span><div><i style="width:${back}%;background:#22c55e"></i></div><b>${back}%</b></div>
        <p class="text-xs text-slate-300 mt-3">Neurônios ativos: <b class="text-white">${3 + Math.floor(state.level / 2)}</b> • Estágio ${idx + 1}/${ARCHETYPES.length}: <b class="text-white">${arch.name}</b></p>
        <p class="text-xs italic text-indigo-300 mt-2">“${JOKES[jokeIdx]}”</p></div></div>`;
    }
    const at = $('pf-attr');
    if (at) {
      const T = getPassiveTalents();
      const rows = Object.entries(CATEGORY_CONFIG).map(([k, c]) => {
        const L = getAttributeLevel(k), raw = state.attributes[k] || 0, base = 80 * (L - 1) ** 2, span = 80 * (2 * L - 1);
        return `<div class="attr-row"><div class="flex justify-between text-sm"><b class="${c.color}">${c.icon} ${c.label}</b><span class="text-slate-300">Nv. ${L}</span></div>
          <div class="sub-progress" style="height:8px"><i style="width:${pct(((raw - base) / span) * 100)}%"></i></div>
          <p class="text-[11px] text-slate-500 mt-1">${raw} XP acumulado • faltam ${Math.max(0, base + span - raw)} para o Nv. ${L + 1}</p></div>`;
      }).join('');
      at.innerHTML = `<div class="glass-card rounded-3xl border border-slate-800 p-4 sm:p-5 mt-4 space-y-4"><h3 class="font-display font-extrabold text-lg text-white">📊 Atributos & Talentos</h3>${rows}
        <div class="talents"><div><b>+${T.bossDmgBonusPct}%</b><span>dano no chefe</span></div><div><b>+${T.pomodoroXpBonusPct}%</b><span>XP no pomodoro</span></div><div><b>+${T.coinsBonusPct}%</b><span>moedas</span></div><div><b>+${T.critChanceBonusPct}%</b><span>chance de crítico</span></div></div></div>`;
    }
    const c = $('pf-col');
    if (c) {
      const un = Object.keys(state.relicsSeen || {});
      const forms = ARCHETYPES.map((a) => {
        const ok = state.level >= a.minLevel;
        return `<div class="form ${ok ? '' : 'locked'} ${a.id === arch.id ? 'cur' : ''}"><img loading="lazy" src="img/cards/${a.id}.webp" alt="${ok ? a.name : 'Bloqueado'}" onerror="this.style.visibility='hidden'"/><small>${ok ? a.name : 'Nv. ' + a.minLevel}</small></div>`;
      }).join('');
      const items = RELICS.map((a) => {
        const ok = un.includes(a.id);
        return `<div class="item ${ok ? '' : 'locked'}" style="--rc:${a.color}"><div class="relic-emoji">${a.icon}</div><small>${ok ? a.name : '???'}</small><em>${a.rarity}</em></div>`;
      }).join('');
      c.innerHTML = `<div class="glass-card rounded-3xl border border-slate-800 p-4 sm:p-5 mt-4"><h3 class="font-display font-extrabold text-lg text-white mb-1">🎭 Formas do Wojak (${ARCHETYPES.filter((a) => state.level >= a.minLevel).length}/${ARCHETYPES.length})</h3><div class="forms">${forms}</div>
        <h3 class="font-display font-extrabold text-lg text-white mt-5 mb-2">🎒 Relíquias descobertas (${un.length}/${RELICS.length})</h3><div class="items">${items}</div></div>`;
    }
    show();
  }

  Hooks.on('afterRenderProfile', () => { build(); fill(); });
  // Erros de scripts de outros domínios chegam como “Script error.” sem detalhe: vão só para o console.
  window.addEventListener('error', (e) => {
    if (!e.filename || !e.lineno || e.message === 'Script error.') { console.warn('[wojak] erro externo ignorado', e.message); return; }
    if (/tailwind|googleapis|gstatic/.test(e.filename)) return;
    try { showToast('⚠️ ' + e.message + ' (' + e.filename.split('/').pop() + ':' + e.lineno + ')', 'error'); } catch (x) {}
  });
})();

/* Galeria da Escalada com as cartas de arte + selo de versão */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  Hooks.on('afterRenderGallery', function () {
    let i = 0;
    $('archetypes-grid').querySelectorAll('.aspect-square').forEach((box) => {
      const a = ARCHETYPES[i++]; if (!a) return;
      box.style.aspectRatio = '3 / 4';
      const inner = box.firstElementChild;
      if (inner) inner.innerHTML = '<img src="img/cards/' + a.id + '.webp" alt="' + a.name + '" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.remove()">';
    });
  });

  const v = document.createElement('div');
  v.textContent = 'v24'; v.style.cssText = 'position:fixed;left:8px;bottom:4px;font-size:9px;opacity:.35;z-index:5;pointer-events:none;color:#94a3b8';
  document.body.append(v);
})();
