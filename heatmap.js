/* heatmap.js — Perfil e heatmap anual de 52 semanas, atalhos de teclado.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   12. COSMETIC ACCESSORY ROULETTE & WARDROBE
   ========================================================================= */

/* =========================================================================
   12B. USER PROFILE & GITHUB-STYLE 52-WEEK ANNUAL HEATMAP
   ========================================================================= */
function renderProfileAndGithubHeatmapCore() {
  const arch = getArchetypeForLevel(state.level);
  const avatarEl = document.getElementById('profile-big-avatar');
  if (avatarEl) avatarEl.innerHTML = getWojakSVG(arch.id, true);

  const uName = document.getElementById('profile-username');
  if (uName) uName.textContent = state.username;
  const lvlPill = document.getElementById('profile-level-pill');
  if (lvlPill) lvlPill.textContent = `Nível ${state.level}`;
  const archSub = document.getElementById('profile-archetype-subtitle');
  if (archSub) archSub.textContent = `${arch.name} • ${arch.league}`;
  const bioEl = document.getElementById('profile-bio-text');
  if (bioEl) bioEl.textContent = `"${state.bio || 'Construindo disciplina um dia de cada vez na Grande Escalada.'}"`;


  const tDone = document.getElementById('stat-tasks-done');
  if (tDone) tDone.textContent = state.stats.tasksDone;
  const bStreak = document.getElementById('stat-best-streak');
  if (bStreak) bStreak.textContent = `${state.bestStreak} dia${state.bestStreak > 1 ? 's' : ''}`;
  const critsEl = document.getElementById('stat-crits');
  if (critsEl) critsEl.textContent = state.stats.crits;

  const gridEl = document.getElementById('github-heatmap-grid');
  const monthsEl = document.getElementById('github-months-row');
  if (gridEl && monthsEl) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() - 364 - today.getDay());

    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    let colsHtml = '';
    let monthsHtml = '';
    let lastMonth = -1;
    let totalYearTasks = 0;

    for (let w = 0; w < 53; w++) {
      const weekDate = new Date(start);
      weekDate.setDate(start.getDate() + w * 7);
      const m = weekDate.getMonth();
      if (m !== lastMonth) {
        monthsHtml += `<span class="w-[14px] overflow-visible whitespace-nowrap">${monthNames[m]}</span>`;
        lastMonth = m;
      } else {
        monthsHtml += `<span class="w-[14px]"></span>`;
      }

      let daysHtml = '';
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(start);
        cellDate.setDate(start.getDate() + w * 7 + d);
        if (cellDate > today) {
          daysHtml += `<div class="github-cell opacity-0"></div>`;
          continue;
        }
        const key = `${cellDate.getFullYear()}-${String(cellDate.getMonth() + 1).padStart(2, '0')}-${String(cellDate.getDate()).padStart(2, '0')}`;
        const count = (state.activityLog && state.activityLog[key]) || 0;
        totalYearTasks += count;

        let bg = 'bg-[#161b22] border border-slate-800/80';
        if (count >= 6) bg = 'bg-[#39d353]';
        else if (count >= 4) bg = 'bg-[#26a641]';
        else if (count >= 2) bg = 'bg-[#006d32]';
        else if (count >= 1) bg = 'bg-[#0e4429]';

        const dateLabel = cellDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
        daysHtml += `<div title="${count} missões concluídas em ${dateLabel}" class="github-cell ${bg} transition hover:ring-1 hover:ring-white/60"></div>`;
      }
      colsHtml += `<div class="flex flex-col gap-[3px]">${daysHtml}</div>`;
    }

    monthsEl.innerHTML = monthsHtml;
    gridEl.innerHTML = colsHtml;
    const totalEl = document.getElementById('annual-contributions-total');
    if (totalEl) totalEl.textContent = totalYearTasks.toLocaleString('pt-BR');
  }

}

function renderProfileAndGithubHeatmap() {
  renderProfileAndGithubHeatmapCore();
  Hooks.run('afterRenderProfile');
}

/* =========================================================================
   13. OFFLINE MULTIPLAYER FRIEND CODES & HONOR AUDIT MODAL
   ========================================================================= */

/* =========================================================================
   14. SHAREABLE WOJAK EVOLUTION CARD GENERATOR (HTML5 CANVAS -> PNG)
   ========================================================================= */
/* =========================================================================
   14. V7 UPGRADES: IMPORT SAVE, UNEQUIP ACCESSORY, SHARE ACCESSORY, ESC/BACKDROP
   ========================================================================= */
// Close modals on Escape key or backdrop click
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    ['vip-modal', 'settings-modal', 'confirm-modal', 'levelup-modal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
    });
  }
});

document.addEventListener('click', (e) => {
  if (e.target && e.target.id && e.target.id.endsWith('-modal')) {
    e.target.classList.add('hidden');
    e.target.classList.remove('flex');
  }
});
