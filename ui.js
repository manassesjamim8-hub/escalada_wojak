/* ui.js — Navegação, modais, avisos e partículas.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   10. NAVIGATION, MODALS, TOASTS & VISUAL PARTICLES
   ========================================================================= */
function switchTabCore(tabId) {
  currentTab = tabId;
  sfx.playClick();

  document.querySelectorAll('.tab-section').forEach(sec => sec.classList.add('hidden'));
  document.getElementById(`tab-${tabId}`).classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.dataset.tab === tabId) {
      btn.classList.add('bg-indigo-600', 'text-white', 'shadow-md');
      btn.classList.remove('text-slate-400', 'hover:text-white');
    } else {
      btn.classList.remove('bg-indigo-600', 'text-white', 'shadow-md');
      btn.classList.add('text-slate-400', 'hover:text-white');
    }
  });

  if (tabId === 'escalada') renderEscaladaGallery();
  if (tabId === 'roleta') renderRoulette();
  if (tabId === 'ranking') renderRanking();
  if (tabId === 'loja') renderShop();
  if (tabId === 'perfil') renderProfileAndGithubHeatmap();
}

function switchTab(tabId) {
  switchTabCore(tabId);
  Hooks.run('afterSwitchTab', tabId);
}

function toggleSound() {
  sfx.muted = !sfx.muted;
  state.soundMuted = sfx.muted;
  saveState();
  renderHeaderAndCharacter();
  if (!sfx.muted) sfx.playClick();
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const colors = {
    info: 'border-indigo-500/50 bg-slate-900/95 text-indigo-100',
    success: 'border-emerald-500/60 bg-slate-900/95 text-emerald-100',
    error: 'border-red-500/60 bg-slate-900/95 text-red-100'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-3 rounded-2xl border shadow-2xl text-xs font-bold backdrop-blur-md animate-pop ${colors[type] || colors.info}`;
  el.textContent = message;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');                 // leitores de tela anunciam o aviso
  container.appendChild(el);
  const readTime = Math.min(9000, 3800 + message.length * 30);                     // mais texto, mais tempo para ler
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.3s ease';
    setTimeout(() => el.remove(), 300);
  }, readTime);
}

function spawnFloatingText(text, x, y, color = '#38bdf8') {
  const el = document.createElement('div');
  el.className = 'xp-floater text-sm sm:text-base drop-shadow-lg';
  el.style.left = `${(x || window.innerWidth / 2) - 40}px`;
  el.style.top = `${(y || window.innerHeight / 2) - 10}px`;
  el.style.color = color;
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function openLevelUpModalCore(newLevel, coinsBonus) {
  const arch = getArchetypeForLevel(newLevel);
  document.getElementById('levelup-new-lvl').textContent = newLevel;
  document.getElementById('levelup-archetype-name').textContent = arch.name;
  document.getElementById('levelup-message').textContent = arch.quote;
  document.getElementById('levelup-coins-bonus').textContent = coinsBonus;
  const stage = document.getElementById('levelup-stage');
  if (stage) { stage.className = 'lv-stage'; stage.innerHTML = ''; mountArchetypeCard(stage, arch.id, 'lv-new'); }

  const modal = document.getElementById('levelup-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function openLevelUpModal(newLevel, coinsBonus) {
  openLevelUpModalCore(newLevel,coinsBonus);
  Hooks.run('afterLevelUpModal', newLevel,coinsBonus);
}

function closeLevelUpModal() {
  const modal = document.getElementById('levelup-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// Aviso de conexão: o jogo funciona offline e o progresso fica salvo no aparelho
window.addEventListener('offline', () => showToast('📴 Você está offline. O jogo continua funcionando e seu progresso fica salvo no aparelho.', 'info'));
window.addEventListener('online', () => showToast('🌐 Conexão de volta.', 'success'));
