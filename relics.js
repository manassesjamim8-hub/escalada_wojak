/* relics.js — roleta de relíquias: 5 relíquias com efeito real, roda, giro, mochila e efeitos ativos.
   Elas afetam só a PROGRESSÃO pessoal. O futuro ranking global ignora todos os multiplicadores. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const H = 3600000;
  const HIGH = ['Raro', 'Lendário', 'Mítico'];

  const RELICS = [
    { id: 'ampulheta',    name: 'Ampulheta da Dopamina', rarity: 'Comum',    weight: 30, color: '#38bdf8', icon: '⏳', kind: 'use',  desc: 'XP em dobro por 1 hora.' },
    { id: 'moeda_sorte',  name: 'Moeda da Sorte',        rarity: 'Comum',    weight: 30, color: '#facc15', icon: '🪙', kind: 'use',  desc: '+50% de moedas por 1 hora.' },
    { id: 'martelo',      name: 'Martelo do Chefe',      rarity: 'Raro',     weight: 25, color: '#ef4444', icon: '🔨', kind: 'use',  desc: 'Dano em dobro no Chefe Semanal por 1 hora.' },
    { id: 'coroa_louros', name: 'Coroa de Louros',       rarity: 'Lendário', weight: 10, color: '#eab308', icon: '👑', kind: 'perm', desc: 'Permanente: +5% de XP em tudo.' },
    { id: 'olho_oraculo', name: 'Olho do Oráculo',       rarity: 'Mítico',   weight: 5,  color: '#ec4899', icon: '🧿', kind: 'perm', desc: 'Permanente: +10% de moedas e +5% de chance de crítico.' }
  ];
  window.RELICS = RELICS;
  let currentWheelRotation = 0, isSpinningWheel = false;

  const TIMED = {
    ampulheta:   { f: 'doubleXpUntil',  d: H },
    moeda_sorte: { f: 'coinBoostUntil', d: H },
    martelo:     { f: 'bossBoostUntil', d: H }
  };
  const PILLS = [['coinBoostUntil', '🪙 Moedas +50%'], ['bossBoostUntil', '🔨 Chefe x2']];
  const on = (t) => (t || 0) > Date.now();

  function ensure() {
    state.relics = state.relics || {};
    state.relicsSeen = state.relicsSeen || {};
    state.spinPity = state.spinPity || 0;
    state.totalSpins = state.totalSpins || 0;
    state._migMsgs = state._migMsgs || [];
  }

  // multiplicadores que entram no cálculo de XP/moedas/chefe (só progressão pessoal; o ranking ignora)
  window.relicMods = function () {
    const r = state.relics || {};
    return {
      xp: r.coroa_louros ? 1.05 : 1,
      coins: (r.olho_oraculo ? 1.1 : 1) * (on(state.coinBoostUntil) ? 1.5 : 1),
      boss: on(state.bossBoostUntil) ? 2 : 1,
      pomo: 1,
      crit: r.olho_oraculo ? 0.05 : 0
    };
  };

  window.useRelic = function (id) {
    ensure();
    const r = RELICS.find((x) => x.id === id);
    if (!r || r.kind !== 'use' || !(state.relics[id] > 0)) return;
    const t = TIMED[id];
    state[t.f] = Math.max(Date.now(), state[t.f] || 0) + t.d;
    state.relics[id] -= 1;
    if (state.relics[id] <= 0) delete state.relics[id];
    sfx.playPurchase(); launchConfetti(30);
    showToast(r.icon + ' ' + r.name + ' ativada! ' + r.desc, 'success');
    saveState(); renderAll();
  };

  /* ---- compra de ticket e roda ---- */
  window.buyRouletteTicket = function () {
    const weekKey = getWeekKeyStr();
    if (state.ticketBuyWeek !== weekKey) { state.ticketBuyWeek = weekKey; state.ticketBoughtThisWeek = 0; }
    if ((state.ticketBoughtThisWeek || 0) >= 2) { sfx.playError(); showToast('🎟️ Você já comprou os 2 tickets desta semana. Ganhe mais cumprindo missões!', 'info'); return; }
    if (state.coins < 350) { sfx.playError(); showToast('❌ Você precisa de 350 moedas para comprar 1 ticket.', 'error'); return; }
    state.coins -= 350;
    state.ticketBoughtThisWeek = (state.ticketBoughtThisWeek || 0) + 1;
    state.tickets = (state.tickets || 0) + 1;
    sfx.playPurchase(); saveState(); renderAll();
    showToast('🎟️ +1 ticket adquirido (' + state.ticketBoughtThisWeek + '/2 nesta semana)!', 'success');
  };

  function buildWheel() {
    const svg = $('roulette-svg');
    if (!svg || svg.dataset.built) return;
    const n = RELICS.length, slice = 360 / n;
    let paths = '';
    RELICS.forEach((r, i) => {
      const a1 = (i * slice - 90) * (Math.PI / 180), a2 = ((i + 1) * slice - 90) * (Math.PI / 180), mid = ((i + 0.5) * slice - 90) * (Math.PI / 180);
      const x1 = 150 + 145 * Math.cos(a1), y1 = 150 + 145 * Math.sin(a1), x2 = 150 + 145 * Math.cos(a2), y2 = 150 + 145 * Math.sin(a2);
      const tx = 150 + 98 * Math.cos(mid), ty = 150 + 98 * Math.sin(mid);
      paths += '<path d="M150,150 L' + x1 + ',' + y1 + ' A145,145 0 0,1 ' + x2 + ',' + y2 + ' Z" fill="' + (i % 2 === 0 ? '#1e1b4b' : '#0f172a') + '" stroke="#334155" stroke-width="1.5"/>' +
        '<text x="' + tx + '" y="' + ty + '" font-size="22" text-anchor="middle" dominant-baseline="central">' + r.icon + '</text>';
    });
    svg.innerHTML = paths;
    svg.dataset.built = '1';
  }

  const pick = (w) => { let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return i; } return 0; };

  window.spinRoulette = function () {
    if (isSpinningWheel) return;
    ensure();
    if ((state.tickets || 0) < 1) { sfx.playError(); showToast('🎟️ Sem Tickets! Ganhe 1 a cada 10 missões e a cada 7 dias de ofensiva, ou compre na Loja por 350 🪙.', 'error'); return; }
    try {
      const w = RELICS.map((r) => r.weight);
      const idx = state.spinPity >= 9 ? pick(w.map((x, i) => (HIGH.includes(RELICS[i].rarity) ? x : 0))) : pick(w);
      state.tickets -= 1; isSpinningWheel = true; saveState(); renderHeaderAndCharacter();
      const n = RELICS.length, slice = 360 / n;
      const target = 360 - (idx * slice + slice / 2);
      currentWheelRotation += 360 * 6 + ((target - (currentWheelRotation % 360) + 360) % 360);
      const wheel = $('roulette-wheel-spinner');
      const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;   // movimento reduzido: giro curto
      if (wheel) { wheel.style.transition = 'transform ' + (calm ? 0.7 : 4.6) + 's cubic-bezier(0.08, 0.92, 0.14, 1)'; wheel.style.transform = 'rotate(' + currentWheelRotation + 'deg)'; }
      sfx.playRouletteSpin(calm ? 600 : 4200);
      setTimeout(() => finishSpin(idx), calm ? 900 : 4300);
    } catch (e) { console.error(e); isSpinningWheel = false; showToast('⚠️ Roleta: ' + e.message, 'error'); }
  };

  function finishSpin(idx) {
    isSpinningWheel = false;
    ensure();
    const r = RELICS[idx], banner = $('roulette-result-banner');
    state.totalSpins += 1;
    state.spinPity = HIGH.includes(r.rarity) ? 0 : state.spinPity + 1;
    state.relicsSeen[r.id] = Date.now();
    let msg;
    if (r.kind === 'perm') {
      if (state.relics[r.id]) { state.coins += 150; grantProgress({ baseXp: 60, baseCoins: 0, noPts: true }); msg = r.icon + ' <strong>' + r.name + '</strong> repetida: <strong>+150 🪙 e +60 XP</strong> de compensação.'; }
      else { state.relics[r.id] = 1; msg = '🎉 <strong class="text-purple-300">' + r.icon + ' ' + r.name + ' (' + r.rarity + ')</strong> desbloqueada! ' + r.desc; }
    } else {
      state.relics[r.id] = (state.relics[r.id] || 0) + 1;
      msg = '🎉 Você ganhou <strong class="text-purple-300">' + r.icon + ' ' + r.name + ' (' + r.rarity + ')</strong>! Abra a Mochila e toque em Usar.';
    }
    launchConfetti(HIGH.includes(r.rarity) ? 110 : 55); sfx.playRareWin();
    if (banner) { banner.innerHTML = msg; }
    showToast(r.icon + ' ' + r.name + ' (' + r.rarity + ')', 'success');
    saveState(); renderAll();
  }

  /* ---- Mochila ---- */
  function renderBackpack() {
    const grid = $('wardrobe-grid');
    if (!grid) return;
    ensure();
    grid.className = 'grid grid-cols-1 sm:grid-cols-2 gap-3';
    const left = Math.max(0, 10 - state.spinPity);
    const head = '<div class="col-span-full text-[11px] text-slate-400 bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">🎯 Garantia: relíquia <b class="text-amber-300">Rara ou melhor</b> em até <b class="text-white">' + left + '</b> giro(s). Escudos de ofensiva: <b class="text-sky-300">' + (state.shields || 0) + '</b> (ganhos a cada 7 dias seguidos).</div>';
    grid.innerHTML = head + RELICS.map((r) => {
      const cnt = state.relics[r.id] || 0, seen = !!state.relicsSeen[r.id] || cnt > 0;
      let act;
      if (r.kind === 'perm') act = cnt ? '<span class="relic-tag ok">✓ Ativa para sempre</span>' : '<span class="relic-tag">Não descoberta</span>';
      else act = cnt ? '<button type="button" class="relic-use" onclick="useRelic(\'' + r.id + '\')">Usar (' + cnt + ')</button>' : '<span class="relic-tag">' + (seen ? 'Sem estoque' : 'Não descoberta') + '</span>';
      return '<div class="relic ' + (seen ? '' : 'locked') + '" style="--rc:' + r.color + '"><div class="relic-art"><span>' + r.icon + '</span><img src="img/relics/' + r.id + '.webp" alt="" onerror="this.remove()"></div>' +
        '<div class="min-w-0 flex-1"><b class="text-sm text-white leading-tight">' + r.name + '</b><br><em class="relic-r">' + r.rarity + '</em>' +
        '<p class="text-[11px] text-slate-400 leading-snug mt-1">' + r.desc + '</p><div class="mt-2">' + act + '</div></div></div>';
    }).join('');
  }
  window.renderRoulette = function () {
    const c = $('roleta-tickets-count');
    if (c) c.textContent = state.tickets || 0;
    buildWheel();
    renderBackpack();
  };

  /* ---- efeitos ativos ---- */
  let box = $('fx-pills');
  if (!box) { box = document.createElement('div'); box.id = 'fx-pills'; document.body.append(box); }
  const clock = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? h + 'h' : '') + String(m).padStart(h ? 2 : 1, '0') + 'm' + String(s % 60).padStart(2, '0'); };
  function pills() {
    if (typeof state === 'undefined') return;
    const out = PILLS.filter(([f]) => on(state[f])).map(([f, l]) => '<span>' + l + ' · ' + clock(state[f] - Date.now()) + '</span>');
    if ((state.relics || {}).coroa_louros) out.push('<span>👑 XP +5%</span>');
    if ((state.relics || {}).olho_oraculo) out.push('<span>🧿 Moedas +10%</span>');
    box.innerHTML = out.slice(0, 3).join('') + (out.length > 3 ? '<span>+' + (out.length - 3) + ' ativos</span>' : '');
  }
  setInterval(pills, 1000);

  Hooks.on('beforeRender', ensure);
  Hooks.on('afterRender', pills);
  Hooks.on('progressMods', (m) => {
    const k = relicMods();
    return { xp: m.xp * k.xp, coins: m.coins * k.coins, boss: m.boss * k.boss, pomo: m.pomo * k.pomo, crit: m.crit + k.crit };
  });

  Hooks.on('afterRenderProfile', () => {
    const n = Object.keys(state.relicsSeen || {}).length;
    [$('profile-accessories-count'), $('stat-accessories')].forEach((el) => { if (el) el.textContent = n + '/' + RELICS.length; });
  });

  Hooks.on('afterInit', () => {
    ensure();
    if (state._migMsgs.length) { const ms = state._migMsgs.splice(0); saveState(); renderAll(); ms.forEach((m, i) => setTimeout(() => showToast(m, 'info'), 1600 + i * 900)); }
  });
})();
