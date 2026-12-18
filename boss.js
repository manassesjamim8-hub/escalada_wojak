/* boss.js — Chefe da Semana = META SEMANAL.
   - Nasce toda segunda-feira, com tamanho calculado pelo SEU histórico (média das últimas semanas + 10%).
   - Cada missão é um golpe. Derrotar até domingo paga prêmio + bônus por dia que sobrou. Se escapar, vem outro na segunda.
   - O golpe acontece um instante DEPOIS da conclusão da missão, com som próprio e o dano real na tela. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const mondayOf = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return fmt(x); };
  const dow = () => (new Date().getDay() + 6) % 7;           // 0 = segunda
  const daysLeft = () => 7 - dow();                          // inclui hoje
  const BASE = () => ((typeof DIFFICULTY_CONFIG === 'object' && DIFFICULTY_CONFIG.media) || { dmg: 140 }).dmg;

  const BOSSES = [
    { name: 'O Procrastinador Supremo', emoji: '🦥', slug: 'procrastinador' },
    { name: 'A Hipergamia Implacável', emoji: '💅', slug: 'hipergamia' },
    { name: 'O Boleto Gigante Acumulado', emoji: '🧾', slug: 'boleto' },
    { name: 'O Algoritmo do Scroll Infinito', emoji: '📱', slug: 'scroll' },
    { name: 'A Preguiça de Segunda-Feira', emoji: '🛌', slug: 'preguica' },
    { name: 'O Monstro da Dopamina Barata', emoji: '🍟', slug: 'dopamina' }
  ];
  const bossFor = (tier) => BOSSES[(Math.max(1, tier) - 1) % BOSSES.length];

  /* ---------- meta da semana ---------- */
  function weeklyGoal() {                                    // média das últimas 4 semanas com atividade, +10%
    const log = state.activityLog || {}, totals = {};
    Object.keys(log).forEach((d) => { const wk = mondayOf(new Date(d + 'T00:00:00')); totals[wk] = (totals[wk] || 0) + log[d]; });
    let sum = 0, n = 0;
    for (let i = 1; i <= 4; i++) { const d = new Date(); d.setDate(d.getDate() - 7 * i); const t = totals[mondayOf(d)]; if (t) { sum += t; n += 1; } }
    return n ? Math.max(8, Math.min(60, Math.ceil((sum / n) * 1.1))) : 10;
  }
  function spawn(ratio) {
    const b = bossFor(state.boss.tier || 1), goal = weeklyGoal(), max = goal * BASE();
    state.boss = Object.assign({}, state.boss, {
      name: b.name, emoji: b.emoji, goal, maxHp: max, defeated: false, weekStart: mondayOf(new Date()),
      hp: ratio != null ? Math.max(1, Math.round(max * ratio)) : max
    });
  }
  window.ensureBossWeek = function () {
    const cur = mondayOf(new Date()), bs = state.boss;
    if (bs.weekStart === cur) return null;
    let msg = null;
    if (bs.weekStart) {
      msg = (!bs.defeated && bs.hp > 0)
        ? '👹 ' + bs.name + ' escapou com ' + Math.round((bs.hp / bs.maxHp) * 100) + '% da vida. Chegou um novo chefe: derrote-o até domingo!'
        : '🗓️ Nova semana, novo chefe! Sua meta foi renovada.';
      spawn(null);
    } else {                                                 // save antigo: mantém o progresso proporcional
      const r = bs.maxHp > 0 ? bs.hp / bs.maxHp : 1;
      spawn(r > 0 && r < 1 ? r : null);
    }
    saveState();
    return msg;
  };

  /* ---------- sons próprios (bem diferentes do “missão concluída”) ---------- */
  SoundEngine.prototype.playBossImpact = function (crit) {
    if (this.muted) return;
    try {
      this.init(); const c = this.ctx; if (!c) return; const t = c.currentTime;
      const len = Math.floor(c.sampleRate * 0.18), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      const ns = c.createBufferSource(); ns.buffer = buf;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(260, t + 0.18);
      const ng = c.createGain(); ng.gain.value = crit ? 0.5 : 0.34;
      ns.connect(lp); lp.connect(ng); ng.connect(c.destination); ns.start(t);
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(crit ? 150 : 120, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.32);
      g.gain.setValueAtTime(crit ? 0.55 : 0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.36);
      if (crit) { this.playTone(1318.5, 'square', 0.26, 0.06, 0.04); this.playTone(987.8, 'triangle', 0.34, 0.08, 0.1); }
    } catch (e) { /* som é opcional */ }
  };
  SoundEngine.prototype.playBossDefeat = function () {
    [[392, 0], [330, 0.16], [262, 0.32]].forEach(([f, d]) => this.playTone(f, 'sawtooth', 0.2, 0.1, d));
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => this.playTone(f, 'triangle', 0.5, 0.15, 0.55 + i * 0.09));
  };

  /* ---------- faixa fixa no topo do painel ---------- */
  let strip = $('boss-strip');
  const dash = $('tab-dashboard');
  if (!strip && dash) {
    strip = document.createElement('div');
    strip.id = 'boss-strip'; strip.className = 'boss-strip';
    strip.innerHTML =
      '<div class="bs-art"><span id="bs-emoji">🦥</span></div>' +
      '<div class="bs-main"><div class="bs-top"><b id="bs-name">Chefe</b><span class="bs-tag">META DA SEMANA</span></div>' +
      '<div class="bs-bar"><i id="bs-trail"></i><i id="bs-fill"></i></div>' +
      '<div class="bs-meta"><span id="bs-hp"></span><span id="bs-left"></span><span id="bs-days"></span></div>' +
      '<div id="bs-status" class="bs-status"></div></div>';
    dash.prepend(strip);
  }

  /* ---------- fila de golpes: acontece DEPOIS da conclusão ---------- */
  let shown = null, busy = false;
  const q = [];
  Hooks.on('bossDamage', function (e) {
    if (!q.length && !busy) shown = e.hpBefore;              // a barra só desce quando o golpe acertar
    q.push({ t: 'hit', dmg: e.dmg, crit: e.crit });
    pump();
  });
  function pump() { if (busy) return; busy = true; step(true); }
  function step(first) {
    if (!q.length) { busy = false; shown = null; renderBossUI(); return; }
    const ev = q.shift();
    setTimeout(() => { play(ev); setTimeout(() => step(false), ev.t === 'defeat' ? 1500 : 650); }, first ? 750 : 120);
  }
  function anchor() {
    const el = $('bs-emoji');
    if (el && el.offsetParent !== null) { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < window.innerHeight) return { x: r.left + r.width / 2, y: r.top, on: true }; }
    return { x: window.innerWidth / 2, y: 120, on: false };
  }
  function play(ev) {
    if (ev.t === 'defeat') {
      sfx.playBossDefeat(); triggerScreenShake(); launchConfetti(110);
      showToast('👹 ' + ev.name + ' DERROTADO! +' + ev.reward + ' 🪙' + (ev.bonus ? ' (inclui +' + ev.bonus + ' por ' + ev.left + plural(ev.left, ' dia', ' dias') + ' de sobra)' : ''), 'success');
      renderBossUI();
      return;
    }
    shown = Math.max(0, (shown == null ? state.boss.hp : shown) - ev.dmg);
    sfx.playBossImpact(ev.crit);
    renderBossUI();
    const a = anchor();
    spawnFloatingText((ev.crit ? '💥 CRÍTICO ' : '⚔️ ') + '-' + ev.dmg, a.x, a.y, ev.crit ? '#fbbf24' : '#f87171');
    [strip, $('boss-emoji')].forEach((el) => { if (el) { el.classList.remove('boss-struck'); void el.offsetWidth; el.classList.add('boss-struck'); } });
  }

  /* ---------- derrota ---------- */
  window.defeatWeeklyBoss = function () {
    const b = state.boss;
    if (b.defeated) return;
    b.defeated = true; b.hp = 0; state.stats.bosses += 1;
    const left = Math.max(0, daysLeft() - 1), bonus = left * 20, reward = 350 + b.tier * 50 + bonus;
    state.coins += reward; b.tier += 1;
    q.push({ t: 'defeat', name: b.name, reward, bonus, left });
    pump();
  };

  /* ---------- tela ---------- */
  window.renderBossUI = function () {
    const b = state.boss;
    if (!b) return;
    const hp = shown == null ? b.hp : shown, max = Math.max(1, b.maxHp || 1);
    const pct = Math.max(0, Math.min(100, (hp / max) * 100));
    const dl = daysLeft();
    const left = Math.ceil(hp / BASE());
    const prize = 350 + (b.tier || 1) * 50 + Math.max(0, dl - 1) * 20;
    let status, cls;
    if (b.defeated) { status = '✅ Meta cumprida! Um novo chefe chega na segunda-feira.'; cls = 'won'; }
    else {
      const need = left / dl, tight = need > ((b.goal || 10) / 7) * 1.3;
      status = (dl === 1 ? '⏰ Último dia! ' : '') + (tight ? '⚠️ Ritmo apertado: ' : '✅ No ritmo: ') + 'precisa de ~' + Math.max(1, Math.ceil(need)) + ' ' + plural(Math.max(1, Math.ceil(need)), 'missão média', 'missões médias') + ' por dia.';
      cls = tight ? 'late' : 'ok';
    }
    const set = (id, fn) => { const el = $(id); if (el) fn(el); };
    if (strip) {
      strip.dataset.state = cls;
      set('bs-emoji', (e) => { e.textContent = b.defeated ? '💀' : b.emoji; });
      set('bs-name', (e) => { e.textContent = b.name; });
      set('bs-fill', (e) => { e.style.width = pct + '%'; });
      set('bs-trail', (e) => { e.style.width = pct + '%'; });
      set('bs-hp', (e) => { e.textContent = Math.ceil(hp).toLocaleString('pt-BR') + ' / ' + max.toLocaleString('pt-BR') + ' HP'; });
      set('bs-left', (e) => { e.textContent = b.defeated ? 'Derrotado' : '≈ ' + left + ' missões'; });
      set('bs-days', (e) => { e.textContent = b.defeated ? '' : (dl === 1 ? 'Último dia' : dl + ' dias restantes'); });
      set('bs-status', (e) => { e.textContent = status; });
    }
    set('boss-emoji', (e) => { e.textContent = b.defeated ? '💀' : b.emoji; });          // painel do hub
    set('boss-name', (e) => { e.textContent = b.name; });
    set('boss-desc', (e) => { e.textContent = b.defeated ? 'Meta cumprida! Novo chefe na segunda.' : 'Meta da semana: derrote-o até domingo (' + (dl === 1 ? 'último dia' : dl + ' dias') + ').'; });
    set('boss-hp-current', (e) => { e.textContent = Math.ceil(hp).toLocaleString('pt-BR'); });
    set('boss-hp-max', (e) => { e.textContent = max.toLocaleString('pt-BR'); });
    set('boss-hp-bar', (e) => { e.style.width = pct + '%'; });
    set('boss-prize', (e) => { e.textContent = b.defeated ? 'Prêmio recebido' : 'Prêmio: +' + prize + ' 🪙'; });
  };

  /* ---------- ciclo semanal ---------- */
  Hooks.on('afterRollover', () => {
    const msg = ensureBossWeek();
    if (msg) { saveState(); renderAll(); setTimeout(() => showToast(msg, 'info'), 900); }
  });
  let initMsg = null;
  Hooks.on('beforeInit', () => { initMsg = ensureBossWeek(); });                // antes de tudo: a semana certa já nasce
  Hooks.on('afterInit', () => { if (initMsg) setTimeout(() => showToast(initMsg, 'info'), 2200); });
  Hooks.on('afterRenderHeader', renderBossUI);
})();
