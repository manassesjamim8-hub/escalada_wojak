/* render.js — Renderização da interface (sincroniza estado → tela).
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   9. RENDERING FUNCTIONS (UI SYNC + HIGH-LEVEL FX + TWEMOJI)
   ========================================================================= */
function applySavedTheme() {
  document.body.classList.remove('theme-gold', 'theme-matrix', 'theme-cyberpunk');
  if (state.isVip && state.activeTheme && state.activeTheme !== 'default') {
    document.body.classList.add(`theme-${state.activeTheme}`);
  }
}

function renderAllCore() {
  applySavedTheme();
  renderHeaderAndCharacter();
  renderTasks();
  renderEscaladaGallery();
  renderRanking();
  renderShop();
  renderRoulette();
  const pf = document.getElementById('tab-perfil');
  if (!pf || !pf.classList.contains('hidden')) renderProfileAndGithubHeatmap();   // pesado: só com a aba aberta
}

function renderAll() {
  Hooks.run('beforeRender');
  renderAllCore();
  Hooks.run('afterRender');
}

function renderHeaderAndCharacterCore() {
  const arch = getArchetypeForLevel(state.level);
  const neededXp = getXPRequiredForLevel(state.level);
  const pct = Math.min(100, Math.round((state.xp / neededXp) * 100));

  document.getElementById('header-mini-avatar').innerHTML = getWojakSVG(arch.id);
  document.getElementById('header-rank-subtitle').textContent = `Nível ${state.level} • ${arch.name}`;
  document.getElementById('header-streak').textContent = state.streak;
  document.getElementById('header-coins').textContent = state.coins.toLocaleString('pt-BR');
  const tHeader = document.getElementById('header-tickets');
  if (tHeader) tHeader.textContent = (state.tickets || 0);

  const vipHeader = document.getElementById('header-vip-badge');
  if (vipHeader) {
    if (state.isVip) {
      vipHeader.classList.remove('hidden');
      vipHeader.classList.add('inline-flex');
    } else {
      vipHeader.classList.add('hidden');
    }
  }

  const nextMs = getNextMilestone(state.level);
  const msEl = document.getElementById('next-milestone-label');
  if (msEl) msEl.textContent = `Nv. ${nextMs.lvl} • ${nextMs.title}`;
  document.getElementById('sound-toggle-btn').textContent = sfx.muted ? '🔇' : '🔊';

  const alertBanner = document.getElementById('daily-alert-banner');
  if (state.completedTodayCount === 0) {
    alertBanner.classList.remove('hidden');
    const sdEl = document.getElementById('alert-streak-days');
    if (sdEl) sdEl.textContent = state.streak;
    const unitEl = document.getElementById('alert-streak-unit');
    if (unitEl) unitEl.textContent = plural(state.streak, 'dia', 'dias');
  } else {
    alertBanner.classList.add('hidden');
  }

  // High-level Card Prestige Visuals (Lv 50+ sheen, Lv 70+ gold ring & stars, Lv 100+ cosmic ring)
  const card = document.getElementById('character-card');
  const eliteClass = state.level >= 50 ? 'tier-elite-fx' : '';
  card.className = `glass-card rounded-3xl p-5 border-2 transition-all duration-500 relative overflow-hidden ${arch.auraClass} ${eliteClass}`;

  const starsOverlay = document.getElementById('char-cosmic-stars');
  const tierCrown = document.getElementById('char-tier-crown');
  const ringWrapper = document.getElementById('avatar-ring-wrapper');

  if (starsOverlay) {
    if (state.level >= 70) starsOverlay.classList.remove('hidden');
    else starsOverlay.classList.add('hidden');
  }

  if (tierCrown) {
    if (state.level >= 70) {
      tierCrown.classList.remove('hidden');
      tierCrown.textContent = state.level >= 100 ? '🌌' : '👑';
    } else {
      tierCrown.classList.add('hidden');
    }
  }

  if (ringWrapper) {
    ringWrapper.className = 'relative p-0.5 rounded-2xl shrink-0';
    if (state.level >= 100) ringWrapper.classList.add('tier-cosmic-ring');
    else if (state.level >= 70) ringWrapper.classList.add('tier-legend-ring');
  }

  document.getElementById('char-league-badge').textContent = arch.league;
  document.getElementById('char-username-display').textContent = state.username;
  document.getElementById('main-wojak-avatar').innerHTML = getWojakSVG(arch.id, true);
  document.getElementById('char-level-num').textContent = state.level;

  const prestigeEl = document.getElementById('prestige-badge');
  if (state.level > 100) {
    prestigeEl.classList.remove('hidden');
    prestigeEl.textContent = `Ascensão Cósmica +${state.level - 100}`;
  } else {
    prestigeEl.classList.add('hidden');
  }

  const titleEl = document.getElementById('char-archetype-title');
  titleEl.textContent = arch.name;
  titleEl.classList.remove('text-cosmic', 'text-gold-legend');
  if (state.level >= 100) {
    titleEl.classList.add('text-cosmic');
  } else if (state.level >= 70) {
    titleEl.classList.add('text-gold-legend');
  }

  document.getElementById('char-archetype-quote').textContent = arch.quote;
  document.getElementById('xp-current-text').textContent = state.xp.toLocaleString('pt-BR');
  document.getElementById('xp-needed-text').textContent = neededXp.toLocaleString('pt-BR');
  document.getElementById('xp-progress-bar').style.width = `${pct}%`;

  const bonusPct = Math.min(state.streak * 10, 100);
  document.getElementById('streak-bonus-label').textContent = `+${bonusPct}% XP${isDoubleXpActive() ? ' (2x POÇÃO!)' : ''}`;
  document.getElementById('total-xp-label').textContent = `${state.totalXp.toLocaleString('pt-BR')} XP`;

  const dailyCap = getDailyXpCap();
  const dEarned = state.dailyXpEarned || 0;
  const capEl = document.getElementById('daily-xp-earned-text');
  const capBar = document.getElementById('daily-xp-cap-bar');
  if (capEl && capBar) {
    capEl.textContent = dEarned.toLocaleString('pt-BR');
    document.getElementById('daily-xp-cap-text').textContent = dailyCap.toLocaleString('pt-BR');
    const capPct = Math.min(100, Math.round((dEarned / dailyCap) * 100));
    capBar.style.width = `${capPct}%`;
    if (dEarned >= dailyCap) {
      capBar.className = 'h-full bg-amber-500 rounded-full transition-all duration-500';
      document.getElementById('daily-xp-cap-note').textContent = '⚠️ Teto diário atingido: modo fadiga ativo (25% XP) até amanhã.';
    } else {
      capBar.className = 'h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500';
      document.getElementById('daily-xp-cap-note').textContent = 'Proteção anti-farm ativa: rendimento 100% integral dentro do limite saudável.';
    }
  }

  renderStakeWidget();

  const talents = getPassiveTalents();
  const talentMap = {
    shape: `+${talents.bossDmgBonusPct}% Dano Chefe`,
    intelecto: `+${talents.pomodoroXpBonusPct}% XP Foco`,
    grind: `+${talents.coinsBonusPct}% de moedas`,
    aura: `+${talents.critChanceBonusPct.toFixed(1)}% Crítico`
  };
  ['shape', 'intelecto', 'grind', 'aura'].forEach(attr => {
    const rawXp = state.attributes[attr] || 0;
    const attrLvl = Math.floor(Math.sqrt(rawXp / 80)) + 1;
    const currBase = Math.pow(attrLvl - 1, 2) * 80;
    const nextBase = Math.pow(attrLvl, 2) * 80;
    const attrPct = Math.min(100, Math.max(8, Math.round(((rawXp - currBase) / (nextBase - currBase)) * 100)));
    document.getElementById(`attr-${attr}-lvl`).textContent = `Nv. ${attrLvl} (${talentMap[attr]})`;
    document.getElementById(`attr-${attr}-bar`).style.width = `${attrPct}%`;
  });

}

function renderHeaderAndCharacter() {
  renderHeaderAndCharacterCore();
  Hooks.run('afterRenderHeader');
}

const WEEKDAY_SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const todayWeekday = () => (new Date().getDay() + 6) % 7;     // 0 = segunda

// Missão recorrente só vale nos dias marcados; sem dias = todo dia
function isDueToday(t) {
  if (t.type !== 'diaria') return true;
  if (!Array.isArray(t.days) || !t.days.length) return true;
  return t.days.includes(todayWeekday());
}

function repeatLabel(t) {
  if (t.type !== 'diaria') return '🎯 Única';
  const d = Array.isArray(t.days) ? [...t.days].sort() : [];
  if (!d.length || d.length === 7) return '🔄 Todo dia';
  if (d.join() === '0,1,2,3,4') return '🔄 Dias úteis';
  if (d.join() === '5,6') return '🔄 Fins de semana';
  return '🔄 ' + d.map((n) => WEEKDAY_SHORT[n]).join(' · ');
}

function renderTasksCore() {
  const container = document.getElementById('tasks-list-container');
  const dueList = state.tasks.filter(t => isDueToday(t));
  const doneCount = dueList.filter(t => t.completed).length;
  document.getElementById('tasks-counter-badge').textContent = `${doneCount}/${dueList.length}`;

  let filtered = state.tasks;
  if (currentTaskFilter === 'pendentes') {
    filtered = dueList.filter(t => !t.completed);
  } else if (['shape', 'intelecto', 'grind', 'aura'].includes(currentTaskFilter)) {
    filtered = state.tasks.filter(t => t.category === currentTaskFilter);
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="text-center py-10 px-4 border border-dashed border-slate-800 rounded-2xl">
        <p class="text-2xl mb-2">🧘‍♂️</p>
        <p class="text-sm font-bold text-slate-300">Nenhuma missão neste filtro.</p>
        <p class="text-xs text-slate-500 mt-1">Adicione novos afazeres acima para continuar farmando XP!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(task => {
    const cat = CATEGORY_CONFIG[task.category] || CATEGORY_CONFIG.aura;
    const diff = DIFFICULTY_CONFIG[task.difficulty] || DIFFICULTY_CONFIG.media;

    return `
      <div class="group flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
        task.completed
          ? 'bg-slate-950/40 border-slate-800/50 opacity-60'
          : 'bg-slate-900/75 hover:bg-slate-900 border-slate-800 hover:border-indigo-500/40'
      }">
        <div class="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <button
            onclick="toggleTaskComplete('${task.id}', event)"
            aria-label="${task.completed ? 'Missão concluída' : 'Concluir missão'}: ${escapeHTML(task.title)}"
            aria-pressed="${!!task.completed}"
            class="w-7 h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition mt-0.5 sm:mt-0 ${
              task.completed
                ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-black'
                : 'border-slate-600 hover:border-indigo-400 bg-slate-950 text-transparent'
            }"
          >✓</button>

          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold leading-snug ${task.completed ? 'line-through text-slate-500' : 'text-slate-100'}">
              ${escapeHTML(task.title)}
            </p>
            <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold border ${cat.bg} ${cat.color}">
                ${cat.icon} ${cat.label}
              </span>
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold border ${diff.badge}">
                +${diff.xp} XP • +${diff.coins} 🪙
              </span>
              <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800/90 text-slate-400">
                ${repeatLabel(task)}
              </span>
            </div>
            ${
              task.subtasks && task.subtasks.length > 0
                ? `<div class="mt-2.5 pl-2 border-l-2 border-indigo-500/40 space-y-1">
                    ${task.subtasks.map((st, sIdx) => `
                      <label onclick="toggleSubtask('${task.id}', ${sIdx})" class="flex items-center gap-2 text-xs cursor-pointer select-none ${
                        st.done ? 'line-through text-slate-500' : 'text-slate-300 hover:text-white'
                      }">
                        <span class="w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                          st.done ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-600 bg-slate-950'
                        }">${st.done ? '✓' : ''}</span>
                        <span>${escapeHTML(st.text)}</span>
                      </label>`).join('')}
                  </div>`
                : ''
            }
          </div>
        </div>

        <button onclick="deleteTask('${task.id}')" title="Excluir missão" class="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition opacity-70 sm:opacity-0 group-hover:opacity-100 shrink-0">
          🗑️
        </button>
      </div>
    `;
  }).join('');
}

function renderTasks() {
  Hooks.run('beforeRenderTasks');
  renderTasksCore();
  Hooks.run('afterRenderTasks');
}

function renderEscaladaGalleryCore() {
  const grid = document.getElementById('archetypes-grid');
  grid.innerHTML = ARCHETYPES.map(arch => {
    const unlocked = state.level >= arch.minLevel;
    const isCurrent = state.level >= arch.minLevel && state.level <= arch.maxLevel;
    const eliteFx = arch.minLevel >= 50 && unlocked ? 'tier-elite-fx' : '';

    return `
      <div class="glass-card rounded-3xl p-4 border-2 transition-all flex flex-col justify-between relative overflow-hidden ${eliteFx} ${
        isCurrent
          ? `${arch.auraClass} scale-[1.02]`
          : unlocked
          ? 'border-slate-700/80'
          : 'border-slate-800/60 opacity-75'
      }">
        <div>
          <div class="flex items-center justify-between mb-2.5">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
              isCurrent
                ? 'bg-indigo-500 text-white'
                : unlocked
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-slate-800 text-slate-400'
            }">
              Nível ${arch.minLevel}${arch.minLevel === 100 ? '+' : ''}
            </span>
            <span class="text-xs font-bold ${isCurrent ? 'text-amber-300' : unlocked ? 'text-emerald-400' : 'text-slate-500'}">
              ${isCurrent ? '⭐ ATUAL' : unlocked ? '✅ Desbloqueado' : '🔒 Bloqueado'}
            </span>
          </div>

          <div class="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-white/10 mb-3">
            <div class="w-full h-full ${unlocked ? '' : 'blur-md brightness-50 scale-105'} transition-all">
              ${getWojakSVG(arch.id)}
            </div>
            ${
              !unlocked
                ? `<div class="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/50 p-3 text-center">
                    <span class="text-3xl mb-1">🔒</span>
                    <span class="text-xs font-extrabold text-white">Alcance o Nível ${arch.minLevel}</span>
                  </div>`
                : ''
            }
          </div>

          <h3 class="font-display font-black text-base uppercase leading-tight ${
            unlocked && arch.minLevel >= 100 ? 'text-cosmic' : unlocked && arch.minLevel >= 70 ? 'text-gold-legend' : 'text-white'
          }">
            ${unlocked ? arch.name : '??? Arquétipo Oculto ???'}
          </h3>
          <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">
            ${unlocked ? arch.desc : 'Continue concluindo suas missões diárias para revelar esta forma.'}
          </p>
        </div>

        <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex justify-between items-center text-[11px] text-slate-400">
          <span>${arch.league}</span>
          <span class="font-mono">${getTotalXPAtLevelStart(arch.minLevel).toLocaleString('pt-BR')} XP</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderEscaladaGallery() {
  renderEscaladaGalleryCore();
  Hooks.run('afterRenderGallery');
}

function renderShop() {
  const sysGrid = document.getElementById('system-shop-grid');
  sysGrid.innerHTML = SYSTEM_SHOP_ITEMS.map(item => `
    <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3">
      <div>
        <div class="flex items-center justify-between">
          <span class="text-2xl">${item.icon}</span>
          ${item.type === 'shield' ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">Possui: ${state.shields}</span>` : ''}
        </div>
        <h4 class="font-bold text-sm text-white mt-2">${item.name}</h4>
        <p class="text-xs text-slate-400 mt-1">${item.desc}</p>
      </div>
      <button
        onclick="buySystemItem('${item.id}')"
        class="w-full py-2.5 rounded-xl font-extrabold text-xs transition ${
          state.coins >= item.cost
            ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20'
            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
        }"
      >Comprar • ${item.cost} 🪙</button>
    </div>
  `).join('');

  const customGrid = document.getElementById('custom-rewards-grid');
  customGrid.innerHTML = state.customRewards.map(r => `
    <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3 relative group">
      <button onclick="deleteCustomReward('${r.id}')" aria-label="Remover recompensa: ${escapeHTML(r.title)}" class="absolute top-2.5 right-2.5 text-slate-600 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 focus:opacity-100 transition">✕</button>
      <h4 class="font-bold text-sm text-white pr-4">${escapeHTML(r.title)}</h4>
      <button
        onclick="redeemCustomReward('${r.id}')"
        class="w-full py-2.5 rounded-xl font-extrabold text-xs transition ${
          state.coins >= r.cost
            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
        }"
      >Resgatar • ${r.cost} 🪙</button>
    </div>
  `).join('');
}
