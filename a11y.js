/* a11y.js — acessibilidade: rótulos de campos, “pular para o conteúdo”, aba atual (aria-current),
   diálogos com foco preso e devolvido, e barras de progresso com valores para leitores de tela. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  /* ---------- campos sem <label> ---------- */
  const FIELD_LABELS = {
    'task-title-input': 'Título da missão', 'task-category-input': 'Categoria da missão', 'task-difficulty-input': 'Dificuldade da missão',
    'task-type-input': 'Frequência da missão', 'task-subtasks-input': 'Subtarefa (Enter adiciona)',
    'reward-title-input': 'Nome da recompensa', 'reward-cost-input': 'Custo da recompensa em moedas',
    'settings-username-input': 'Apelido', 'settings-bio-input': 'Biografia', 'backup-file-input': 'Arquivo de backup'
  };
  const ICON_LABELS = { 'sound-toggle-btn': 'Ligar ou desligar o som' };
  function labelFields() {
    document.querySelectorAll('button').forEach((b) => {
      if (b.getAttribute('aria-label') || b.title || b.getAttribute('aria-labelledby')) return;
      const t = (b.textContent || '').trim();
      if (/[A-Za-zÀ-ÿ0-9]/.test(t)) return;
      const name = ICON_LABELS[b.id] || (/^[✕×]$/.test(t) ? 'Fechar' : '');
      if (name) b.setAttribute('aria-label', name);
    });
    document.querySelectorAll('input, select, textarea').forEach((el) => {
      if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || (el.id && document.querySelector('label[for="' + el.id + '"]')) || el.closest('label')) return;
      const text = FIELD_LABELS[el.id] || el.getAttribute('title') || el.getAttribute('placeholder');
      if (text) el.setAttribute('aria-label', text);
    });
  }

  /* ---------- pontos de referência e “pular para o conteúdo” ---------- */
  function landmarks() {
    if ($('skip-link')) return;
    const a = document.createElement('a');
    a.id = 'skip-link'; a.className = 'skip-link'; a.href = '#main-content'; a.textContent = 'Pular para o conteúdo';
    a.addEventListener('click', (e) => { e.preventDefault(); const m = $('main-content'); if (m) m.focus(); });
    document.body.prepend(a);
  }

  /* ---------- aba atual ---------- */
  function markTab(tab) {
    document.querySelectorAll('.nav-btn').forEach((b) => { if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  }
  Hooks.on('afterSwitchTab', markTab);

  /* ---------- diálogos ---------- */
  const open = [];                                   // pilha de diálogos abertos
  function setupDialog(modal) {
    const box = modal.firstElementChild;
    if (!box) return;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.tabIndex = -1;
    const h = box.querySelector('h1,h2,h3');
    if (h) { if (!h.id) h.id = modal.id + '-title'; box.setAttribute('aria-labelledby', h.id); } else box.setAttribute('aria-label', 'Janela');
    const sync = () => {
      const visible = !modal.classList.contains('hidden');
      const idx = open.findIndex((o) => o.modal === modal);
      if (visible && idx < 0) { const rec = { modal, box, opener: document.activeElement }; open.push(rec); const f = focusables(box); (f[0] || box).focus({ preventScroll: true }); }
      else if (!visible && idx >= 0) { const [rec] = open.splice(idx, 1); if (rec.opener && rec.opener.isConnected && rec.opener !== document.body) rec.opener.focus({ preventScroll: true }); }
    };
    new MutationObserver(sync).observe(modal, { attributes: true, attributeFilter: ['class'] });
  }
  const focusables = (root) => [...root.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter((e) => e.offsetParent !== null);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !open.length) return;
    const { box } = open[open.length - 1], f = focusables(box);
    if (!f.length) { e.preventDefault(); box.focus(); return; }
    const i = f.indexOf(document.activeElement);
    if (!box.contains(document.activeElement)) { e.preventDefault(); f[0].focus(); }
    else if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  /* ---------- barras de progresso ---------- */
  function bar(el, label) {
    if (!el) return;
    const w = parseFloat(el.firstElementChild && el.firstElementChild.style.width);
    el.setAttribute('role', 'progressbar'); el.setAttribute('aria-label', label);
    el.setAttribute('aria-valuemin', '0'); el.setAttribute('aria-valuemax', '100'); el.setAttribute('aria-valuenow', Number.isFinite(w) ? String(Math.round(w)) : '0');
  }
  function bars() {
    const xp = $('xp-progress-bar');
    bar(xp && xp.parentElement, 'Progresso de XP até o próximo nível');
    const fill = $('bs-fill'); bar(fill && fill.parentElement, 'Vida do chefe da semana');
    bar(document.querySelector('.td-bar'), 'Progresso do dia');
  }
  Hooks.on('afterRender', bars);
  Hooks.on('afterRender', labelFields);
  // o que for criado depois (listas, modais dinâmicos) também recebe nome
  let pending = null;
  new MutationObserver(() => { clearTimeout(pending); pending = setTimeout(labelFields, 60); }).observe(document.body, { childList: true, subtree: true });
  Hooks.on('afterRenderHeader', bars);

  Hooks.on('afterInit', () => {
    landmarks(); labelFields();
    ['levelup-modal', 'settings-modal', 'confirm-modal', 'vip-modal'].forEach((id) => { const m = $(id); if (m) setupDialog(m); });
    markTab(typeof currentTab === 'string' ? currentTab : 'dashboard');
    bars();
  });
})();
