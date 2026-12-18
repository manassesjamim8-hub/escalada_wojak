/* juice.js — “suco” e atmosfera: loot voador, morph do level-up, modo Fever, pulso de “quase lá”,
   aversão à perda após as 20h, trilha da montanha e partículas ambientes por nível.
   Tudo entra por ganchos (Hooks); nada aqui reescreve funções do núcleo. */

// Loot voador: XP e moedas saem do checkbox em direção ao painel
function spawnFlyingLoot(startX, startY) {
  if (startX == null || startY == null) return;
  const targets = [
    { el: document.getElementById('header-coins'), icon: '🪙', count: 5 },
    { el: document.getElementById('xp-progress-bar'), icon: '⚡', count: 4 }
  ];

  targets.forEach(({ el, icon, count }) => {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const destX = rect.left + rect.width / 2;
    const destY = rect.top + rect.height / 2;

    for (let i = 0; i < count; i++) {
      const orb = document.createElement('div');
      orb.className = 'flying-orb';
      orb.textContent = icon;
      const spreadX = (Math.random() - 0.5) * 70;
      const spreadY = (Math.random() - 0.5) * 50;
      orb.style.left = `${startX + spreadX}px`;
      orb.style.top = `${startY + spreadY}px`;
      document.body.appendChild(orb);

      const delay = i * 55;
      setTimeout(() => {
        const dx = destX - (startX + spreadX);
        const dy = destY - (startY + spreadY);
        orb.style.transform = `translate(${dx}px, ${dy}px) scale(0.55)`;
        orb.style.opacity = '0.15';
      }, 20 + delay);

      setTimeout(() => {
        orb.remove();
        if (i === count - 1) {
          const pill = el.closest('div') || el;
          pill.classList.remove('hud-pop');
          void pill.offsetWidth;
          pill.classList.add('hud-pop');
        }
      }, 760 + delay);
    }
  });
}

// Inclinação holográfica 3D no retrato do Wojak
(function initHoloPortraitTilt() {
  const box = document.getElementById('wojak-holo-box');
  if (!box) return;
  box.addEventListener('mousemove', (e) => {
    const rect = box.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pctX = (x / rect.width) * 100;
    const pctY = (y / rect.height) * 100;
    const rotY = ((x / rect.width) - 0.5) * 18;
    const rotX = (0.5 - (y / rect.height)) * 18;
    box.style.setProperty('--mx', `${pctX}%`);
    box.style.setProperty('--my', `${pctY}%`);
    box.style.transform = `perspective(500px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;
  });
  box.addEventListener('mouseleave', () => {
    box.style.transform = 'perspective(500px) rotateX(0deg) rotateY(0deg) scale(1)';
  });
})();

// Guarda o arquétipo de antes da missão, para o level-up mostrar “antes → depois”
Hooks.on('beforeGrantProgress', () => { window._lastPrevArchetype = getArchetypeForLevel(state.level); });

Hooks.on('afterGrantProgress', (opts) => {
  if (opts && opts.eventX && opts.eventY) spawnFlyingLoot(opts.eventX, opts.eventY);
});

// Level-up: quando o card muda de forma, o anterior treme, se dissolve e a nova forma “vira” no lugar
Hooks.on('afterLevelUpModal', (newLevel) => {
  const stage = document.getElementById('levelup-stage'), lbl = document.getElementById('levelup-new-badge-lbl');
  if (!stage) return;
  const newArch = getArchetypeForLevel(newLevel), prevArch = window._lastPrevArchetype;
  const evolved = !!(prevArch && prevArch.id !== newArch.id);
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  stage.innerHTML = '';
  stage.className = 'lv-stage' + (evolved && !calm ? ' evolving' : '');
  if (evolved && !calm) mountArchetypeCard(stage, prevArch.id, 'lv-old');
  mountArchetypeCard(stage, newArch.id, 'lv-new');
  if (lbl) { lbl.classList.toggle('hidden', !evolved); lbl.textContent = '✨ Nova forma desbloqueada: ' + newArch.name; }
  if (evolved && !calm) setTimeout(() => sfx.playRareWin(), 1000);
});

// Modo Fever (3+ missões hoje), pulso de “quase lá” (>= 82% do XP) e aversão à perda (após 20h sem missão)
Hooks.on('afterRenderHeader', () => {
  const $ = (id) => document.getElementById(id);
  const todayCount = state.completedTodayCount || 0;

  const feverPill = $('fever-combo-pill'), feverText = $('fever-combo-text');
  document.body.classList.toggle('fever-mode', todayCount >= 3);
  if (feverPill) { feverPill.classList.toggle('hidden', todayCount < 3); feverPill.classList.toggle('flex', todayCount >= 3); }
  if (feverText && todayCount >= 3) feverText.textContent = `COMBO x${todayCount}`;

  const neededXp = getXPRequiredForLevel(state.level);
  const pct = Math.min(100, Math.round((state.xp / neededXp) * 100));
  const xpBar = $('xp-progress-bar'), zHint = $('zeigarnik-hint');
  if (xpBar && zHint) {
    const near = pct >= 82;
    xpBar.classList.toggle('zeigarnik-bar', near);
    zHint.classList.toggle('hidden', !near);
    if (near) zHint.textContent = `🔥 FALTA SÓ ${Math.max(1, neededXp - state.xp)} XP PARA SUBIR DE NÍVEL!`;
  }

  // Aviso diário: dois textos fixos que só alternam a visibilidade (nunca se reescreve o HTML do aviso)
  const now = new Date(), atRisk = todayCount === 0 && now.getHours() >= 20;
  const card = $('character-card'), banner = $('daily-alert-banner'), normal = $('alert-normal'), risk = $('alert-risk');
  if (card) card.classList.toggle('wojak-at-risk', atRisk);
  if (banner) banner.classList.toggle('alert-risk-mode', atRisk);
  if (normal) normal.classList.toggle('hidden', atRisk);
  if (risk) {
    risk.classList.toggle('hidden', !atRisk);
    if (atRisk) {
      const minsLeft = (23 - now.getHours()) * 60 + (59 - now.getMinutes());
      const hh = String(Math.floor(minsLeft / 60)).padStart(2, '0'), mm = String(minsLeft % 60).padStart(2, '0');
      risk.innerHTML = `🚨 RISCO CRÍTICO DE REGRESSÃO! Seu Wojak está perdendo a aura. Conclua 1 missão em <strong>${hh}h ${mm}m</strong> para salvar sua ofensiva de ${state.streak} ${plural(state.streak, 'dia', 'dias')}!`;
    }
  }
});

// Trilha da montanha na aba Escalada
Hooks.on('afterRenderGallery', () => {
  const tracker = document.getElementById('mountain-summit-tracker');
  if (!tracker) return;
  const pct = Math.min(100, Math.round((state.level / 100) * 100));
  const currentArch = getArchetypeForLevel(state.level);
  tracker.innerHTML = `
    <div class="flex items-center justify-between text-xs font-extrabold mb-1.5">
      <span class="text-slate-300">🏔️ Altitude da Escalada: <strong class="text-indigo-300">${currentArch.name}</strong></span>
      <span class="text-amber-300">${pct}% até a Singularidade (Nv. 100)</span>
    </div>
    <div class="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
      <div class="h-full rounded-full bg-gradient-to-r from-slate-500 via-indigo-500 via-amber-400 to-fuchsia-500 transition-all duration-700" style="width: ${pct}%"></div>
    </div>
  `;
});

// Partículas ambientes combinando com a liga do jogador
let ambientTick = 0;
Hooks.on('particleTick', () => {
  ambientTick += 1;
  if (ambientTick % 14 !== 0 || particles.length >= 75) return;
  const lvl = state.level || 1;
  if (lvl >= 85) {          // estrelas de nebulosa cósmica
    particles.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.35, vy: -0.2 - Math.random() * 0.4,
      size: 2.5 + Math.random() * 3, color: Math.random() > 0.5 ? '#c084fc' : '#38bdf8', alpha: 0.55, rot: 0 });
  } else if (lvl >= 50) {   // brasas da forja subindo
    particles.push({ x: Math.random() * canvas.width, y: canvas.height + 10, vx: (Math.random() - 0.5) * 0.8, vy: -1.4 - Math.random() * 1.4,
      size: 3 + Math.random() * 3, color: Math.random() > 0.4 ? '#f97316' : '#facc15', alpha: 0.6, rot: 45 });
  }
});
