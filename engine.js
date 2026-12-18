/* engine.js — Lógica central de gamificação: XP, nível, moedas, virada do dia.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   5. CORE GAMIFICATION LOGIC
   ========================================================================= */
function triggerScreenShake() {
  document.body.classList.remove('shake-active');
  void document.body.offsetWidth;
  document.body.classList.add('shake-active');
  setTimeout(() => document.body.classList.remove('shake-active'), 450);
}

function getStreakBonusMultiplier() {
  const bonusPercent = Math.min(state.streak * 10, 100);
  return 1 + bonusPercent / 100;
}

function isDoubleXpActive() {
  return state.doubleXpUntil > Date.now();
}

function grantProgressCore({ baseXp, baseCoins, category = null, bossDamage = 0, eventX = null, eventY = null, isPomodoro = false }) {
  const talents = getPassiveTalents();
  const rm = Hooks.filter('progressMods', { xp: 1, coins: 1, boss: 1, pomo: 1, crit: 0 });
  const critChance = 0.22 + (talents.critChanceBonusPct / 100) + rm.crit;
  const isCrit = Math.random() < critChance;
  const critMult = isCrit ? 2 : 1;
  const streakMult = getStreakBonusMultiplier();
  const potionMult = isDoubleXpActive() ? 2 : 1;
  const pomoMult = isPomodoro ? (1 + talents.pomodoroXpBonusPct / 100) * rm.pomo : 1;
  const coinTalentMult = 1 + (talents.coinsBonusPct / 100);

  const dailyCap = getDailyXpCap();
  const isFatigued = (state.dailyXpEarned || 0) >= dailyCap;
  const fatigueMult = isFatigued ? 0.25 : 1;

  const finalXp = Math.max(1, Math.round(baseXp * streakMult * potionMult * pomoMult * critMult * fatigueMult * rm.xp));
  const finalCoins = Math.max(1, Math.round(baseCoins * critMult * coinTalentMult * fatigueMult * rm.coins));

  state.xp += finalXp;
  state.totalXp += finalXp;
  state.dailyXpEarned = (state.dailyXpEarned || 0) + finalXp;
  state.coins += finalCoins;

  if (isFatigued) {
    showToast('🛡️ Limite diário de foco atingido: rendimento reduzido (25%) até amanhã.', 'info');
  }

  if (isCrit) {
    state.stats.crits += 1;
    launchConfetti(40);
  }

  if (category && state.attributes[category] !== undefined) {
    state.attributes[category] += finalXp;
  }

  spawnFloatingText(
    `+${finalXp} XP  +${finalCoins} 🪙${isCrit ? ' ⚡CRÍTICO!' : ''}`,
    eventX,
    eventY,
    isCrit ? '#f472b6' : '#38bdf8'
  );

  if (bossDamage > 0 && !state.boss.defeated) {
    const shapeMult = 1 + (talents.bossDmgBonusPct / 100);
    const finalDmg = Math.round(bossDamage * critMult * shapeMult * rm.boss);
    const hpBefore = state.boss.hp;
    state.boss.hp = Math.max(0, state.boss.hp - finalDmg);
    Hooks.run('bossDamage', { dmg: finalDmg, crit: critMult > 1, hpBefore });
    if (state.boss.hp === 0) {
      defeatWeeklyBoss();
    }
  }

  let leveledUp = false;
  let needed = getXPRequiredForLevel(state.level);
  while (state.xp >= needed) {
    state.xp -= needed;
    state.level += 1;
    leveledUp = true;
    needed = getXPRequiredForLevel(state.level);
  }

  if (leveledUp) {
    const levelBonusCoins = state.level * 25;
    state.coins += levelBonusCoins;
    if (state.level % 3 === 0) {
      state.tickets = (state.tickets || 0) + 1;
      showToast(`🎟️ Marco de Nível ${state.level}! Você ganhou +1 Ticket da Roleta!`, 'success');
    }
    sfx.playLevelUp();
    triggerScreenShake();
    launchConfetti(state.level >= 70 ? 140 : 90);
    openLevelUpModal(state.level, levelBonusCoins);
  } else {
    sfx.playTaskComplete(isCrit, state.completedTodayCount || 1);
  }

  saveState();
  renderAll();
}

function grantProgress(opts) {
  Hooks.run('beforeGrantProgress', opts);
  grantProgressCore(opts);
  Hooks.run('afterGrantProgress', opts);
}
