/* themes.js — Passe VIP e temas (inativo até o pagamento real existir).
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   10B. CHAD VIP & THEME MONETIZATION SYSTEM
   ========================================================================= */
function openVipModal() {
  sfx.playClick();
  const modal = document.getElementById('vip-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeVipModal() {
  const modal = document.getElementById('vip-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function activateVipKey() {
  // O Passe VIP só será ativado por pagamento confirmado no servidor. Nada de chaves no código.
  showToast('👑 O Passe VIP chega junto com as contas e o ranking global.', 'info');
}

function setAppTheme(themeName) {
  if (!state.isVip && themeName !== 'default') {
    sfx.playError();
    showToast('🔒 Os temas visuais chegam com o Passe VIP (em breve).', 'info');
    return;
  }
  state.activeTheme = themeName;
  sfx.playClick();
  saveState();
  applySavedTheme();
  showToast(`🎨 Tema visual "${themeName.toUpperCase()}" aplicado!`, 'success');
}

function openSettingsModal() {
  document.getElementById('settings-username-input').value = state.username;
  const bioInp = document.getElementById('settings-bio-input');
  if (bioInp) bioInp.value = state.bio || '';
  const modal = document.getElementById('settings-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function openEditProfileModal() {
  openSettingsModal();
  setTimeout(() => document.getElementById('settings-username-input').focus(), 100);
}

function closeSettingsModal() {
  const modal = document.getElementById('settings-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function saveUsername() {
  const val = document.getElementById('settings-username-input').value.trim();
  const bioVal = document.getElementById('settings-bio-input')?.value.trim();
  if (val) state.username = val;
  if (bioVal !== undefined) state.bio = bioVal || 'Construindo disciplina um dia de cada vez na Grande Escalada.';
  saveState();
  renderAll();
  closeSettingsModal();
  showToast('✅ Perfil atualizado com sucesso!', 'success');
}

function simulateJumpToLevel(targetLvl) {
  if (!window.DEV) return; // ferramenta de desenvolvedor: abra o jogo com ?dev=1
  state.level = targetLvl;
  state.xp = 0;
  state.totalXp = getTotalXPAtLevelStart(targetLvl) + 10;
  state.coins += 250;
  saveState();
  renderAll();
  closeSettingsModal();
  sfx.playLevelUp();
  triggerScreenShake();
  launchConfetti(80);
  showToast(`🔮 Simulação ativada: Você saltou para o Nível ${targetLvl}!`, 'success');
}

function confirmResetProgress() {
  closeSettingsModal();
  const modal = document.getElementById('confirm-modal');
  document.getElementById('confirm-modal-title').textContent = 'Resetar toda sua jornada?';
  document.getElementById('confirm-modal-desc').textContent = 'Você voltará ao Nível 1 (Resto de Chorume Digital) e perderá suas moedas e histórico.';
  document.getElementById('confirm-modal-action-btn').onclick = () => {
    localStorage.removeItem(STORAGE_KEY);
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    saveState();
    closeConfirmModal();
    renderAll();
    showToast('🔄 Jornada reiniciada do zero.', 'info');
  };
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeConfirmModal() {
  const modal = document.getElementById('confirm-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function showStreakInfo() {
  const bonus = Math.min(state.streak * 10, 100);
  showToast(`🔥 Ofensiva atual: ${state.streak} ${plural(state.streak, 'dia', 'dias')}! Bônus ativo de +${bonus}% XP em todas as missões.`, 'info');
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* Confetti Particle Canvas System */
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function launchConfetti(amount = 40) {
  const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#38bdf8', '#fde047'];
  for (let i = 0; i < amount; i++) {
    particles.push({
      x: window.innerWidth * (0.25 + Math.random() * 0.5),
      y: window.innerHeight * 0.45,
      vx: (Math.random() - 0.5) * 15,
      vy: (Math.random() - 0.85) * 15,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      rot: Math.random() * 360
    });
  }
}

function animateParticlesCore() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.35;
    p.alpha -= 0.016;
    p.rot += 6;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  }
  requestAnimationFrame(animateParticles);
}

function animateParticles() {
  Hooks.run('particleTick');
  animateParticlesCore();
}

setInterval(() => {
  const banner = document.getElementById('active-buff-banner');
  if (isDoubleXpActive()) {
    banner.classList.remove('hidden');
    const rem = Math.max(0, Math.floor((state.doubleXpUntil - Date.now()) / 1000));
    const m = String(Math.floor(rem / 60)).padStart(2, '0');
    const s = String(rem % 60).padStart(2, '0');
    document.getElementById('active-buff-timer').textContent = `${m}:${s}`;
  } else {
    banner.classList.add('hidden');
  }
}, 1000);

function initApp() {
  sfx.muted = !!state.soundMuted;
  checkDailyRollover();
  switchTab('dashboard');
  renderAll();
  animateParticles();
}
window.addEventListener('load', () => {
  Hooks.run('beforeInit');
  initApp();
  Hooks.run('afterInit');
});
