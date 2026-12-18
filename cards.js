/* cards.js — Cartas de conquista colecionáveis + molduras/fundos + Meu Card */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const REWARD = { Comum: 50, Raro: 120, 'Épico': 250, 'Lendário': 500, 'Mítico': 1000 };
  const seen = (s) => Object.keys(s.relicsSeen || {}).length;

  // [id, título, frase, ícone, raridade, condição, como desbloquear]
  const ACH = [
    ['first_blood', 'Primeiro Passo', 'Toda escalada começa com um clique.', '🌱', 'Comum', (s) => s.stats.tasksDone >= 1, 'Conclua sua primeira missão.'],
    ['streak_3', 'Saindo do Chorume', 'O fundo do poço tem escada.', '🔥', 'Comum', (s) => s.bestStreak >= 3, 'Alcance 3 dias seguidos.'],
    ['tasks_10', 'Aquecendo os Motores', 'Dez missões e nenhum chilique.', '⚙️', 'Comum', (s) => s.stats.tasksDone >= 10, 'Conclua 10 missões.'],
    ['relic_1', 'Primeira Relíquia', 'Brilha, mas ainda não paga boleto.', '🔮', 'Comum', (s) => seen(s) >= 1, 'Ganhe uma relíquia na roleta.'],
    ['streak_7', 'Semana Impecável', 'Sete dias sem fugir do checklist.', '⚡', 'Raro', (s) => s.bestStreak >= 7, 'Alcance 7 dias seguidos.'],
    ['tasks_25', 'Operário Focado', 'Vinte e cinco tarefas, zero desculpas.', '🛠️', 'Raro', (s) => s.stats.tasksDone >= 25, 'Conclua 25 missões.'],
    ['crit_5', 'Sortudo da Dopamina', 'A sorte também trabalha em equipe.', '💥', 'Raro', (s) => s.stats.crits >= 5, 'Acerte 5 críticos.'],
    ['boss_1', 'Caçador de Procrastinação', 'Ele caiu. Você nem suou.', '👹', 'Raro', (s) => s.stats.bosses >= 1, 'Derrote 1 Chefe Semanal.'],
    ['lvl_10', 'Nostálgico de Madrugada', 'Dormir é para quem não tem prazo.', '🌧️', 'Raro', (s) => s.level >= 10, 'Chegue ao nível 10.'],
        ['coins_1000', 'Investidor de Sofá', 'Meu dinheiro trabalha mais que eu.', '🏦', 'Raro', (s) => (s.coins || 0) >= 1000, 'Junte 1.000 🪙.'],
    ['tasks_50', 'Boleto Quitado', 'Vencido? Eu enfrento.', '🧾', 'Épico', (s) => s.stats.tasksDone >= 50, 'Conclua 50 missões.'],
    ['streak_14', 'Duas Semanas de Pé', 'A constância virou personalidade.', '📆', 'Épico', (s) => s.bestStreak >= 14, 'Alcance 14 dias seguidos.'],
    ['lvl_25', 'Dopamina Pura', 'Trabalhar virou o meu novo vício.', '🧪', 'Épico', (s) => s.level >= 25, 'Chegue ao nível 25.'],
    ['boss_5', 'Exterminador de Procrastinação', 'Cinco chefes. Nenhum atraso.', '⚔️', 'Épico', (s) => s.stats.bosses >= 5, 'Derrote 5 Chefes Semanais.'],
        ['coins_2500', 'Rentista de Quarto', 'Juros compostos, preguiça descomposta.', '💰', 'Épico', (s) => (s.coins || 0) >= 2500, 'Junte 2.500 🪙.'],
        ['relic_4', 'Colecionador de Relíquias', 'Mochila cheia, agenda também.', '🎒', 'Épico', (s) => seen(s) >= 4, 'Descubra 4 relíquias.'],
    ['lvl_50', 'Elite da Academia', 'Peito estufado, cartão estourado.', '💪', 'Épico', (s) => s.level >= 50, 'Chegue ao nível 50.'],
    ['tasks_100', 'Centurião da Rotina', 'Cem missões. O Chorume nem te reconhece.', '🏛️', 'Lendário', (s) => s.stats.tasksDone >= 100, 'Conclua 100 missões.'],
    ['streak_30', 'Mês Sem Chorar', 'Trinta dias. O Wojak antigo sumiu.', '🗓️', 'Lendário', (s) => s.bestStreak >= 30, 'Alcance 30 dias seguidos.'],
    ['crit_25', 'Rei do Crítico', 'Até o azar pede autógrafo.', '👑', 'Lendário', (s) => s.stats.crits >= 25, 'Acerte 25 críticos.'],
    ['lvl_70', 'Soberano da Mandíbula', 'Sim.', '🗿', 'Lendário', (s) => s.level >= 70, 'Chegue ao nível 70.'],
        ['relic_all', 'Relíquia Suprema', 'Cinco relíquias. Zero espaço na mochila.', '🧿', 'Lendário', (s) => seen(s) >= 5, 'Descubra as 5 relíquias.'],
        ['coins_5000', 'Magnata do Meme', 'Vamos todos conseguir. Eu já consegui.', '💎', 'Mítico', (s) => (s.coins || 0) >= 5000, 'Junte 5.000 🪙.'],
    ['lvl_100', 'Singularidade', 'Vamos TODOS conseguir.', '🌌', 'Mítico', (s) => s.level >= 100, 'Chegue ao nível 100.']
  ].map(([id, title, quote, icon, r, check, hint]) => ({ id, title, quote, icon, r, check, hint }));
  window.ACH_CARDS = ACH;

  const FRAMES = [
    { id: 'padrao', name: 'Original', price: 0, c: ['#0000', '#0000', '#0000'] },
    { id: 'bronze', name: 'Bronze Polido', price: 200, c: ['#b45309', '#fbbf24', '#78350f'] },
    { id: 'prata', name: 'Prata Escovada', price: 300, c: ['#94a3b8', '#f1f5f9', '#475569'] },
    { id: 'ouro', name: 'Ouro Imperial', price: 500, c: ['#a16207', '#fde047', '#854d0e'] },
    { id: 'neon', name: 'Neon Cíber', price: 800, c: ['#22d3ee', '#a855f7', '#22c55e'], anim: 'neon' },
    { id: 'chamas', name: 'Chamas da Ofensiva', price: 900, c: ['#dc2626', '#f97316', '#fde047'], anim: 'fire' },
    { id: 'cristal', name: 'Cristal Holográfico', price: 1200, c: ['#67e8f9', '#f0abfc', '#fde68a'], anim: 'holo' },
    { id: 'cosmico', name: 'Moldura Cósmica', ach: 'lvl_100', c: ['#f43f5e', '#facc15', '#38bdf8'], anim: 'holo' }
  ];
  const BGS = [
    { id: 'padrao', name: 'Escuro', price: 0, c: ['#0b0e14', '#111827'] },
    { id: 'chorume', name: 'Porão do Chorume', price: 100, c: ['#052e16', '#0a0f0a'], pat: 'grime' },
    { id: 'estrelas', name: 'Cosmos', price: 400, c: ['#1e1b4b', '#020617'], pat: 'stars' },
    { id: 'aurora', name: 'Aurora', price: 300, c: ['#0f172a', '#4c1d95'], pat: 'aurora' },
    { id: 'cidade', name: 'Skyline Dourada', price: 500, c: ['#451a03', '#1e1b4b'], pat: 'city' },
    { id: 'matrix', name: 'Chuva de Código', price: 700, c: ['#022c22', '#000000'], pat: 'matrix' },
    { id: 'tesouro', name: 'Cofre de Ouro', ach: 'coins_5000', c: ['#713f12', '#1c1917'], pat: 'gold' }
  ];

  function ensure() {
    state.achCards = state.achCards || {};
    state.cosm = state.cosm || { frame: 'padrao', bg: 'padrao', card: null, own: ['frame:padrao', 'bg:padrao'] };
  }
  const owns = (kind, o) => !!o.ach ? !!state.achCards[o.ach] : (!o.price || state.cosm.own.includes(kind + ':' + o.id));

  /* ---- carta de conquista (HTML) ---- */
  function cardHTML(a, unlocked) {
    return '<div class="ach-card ' + (unlocked ? '' : 'locked') + '" data-r="' + a.r + '"><div class="ach-art"><span class="ach-emoji">' + (unlocked ? a.icon : '❔') + '</span>' +
      (unlocked ? '<img src="img/ach/' + a.id + '.webp" alt="" loading="lazy" onerror="this.remove()">' : '') + '</div>' +
      '<div class="ach-scroll"><b>' + (unlocked ? a.title : '???') + '</b><i>' + (unlocked ? '“' + a.quote + '”' : a.hint) + '</i></div><small class="ach-rar">' + a.r + '</small></div>';
  }

  /* ---- sincronizar conquistas + revelação ---- */
  const queue = [];
  function sync() {
    ensure();
    const got = [];
    ACH.forEach((a) => { if (!state.achCards[a.id] && a.check(state)) { state.achCards[a.id] = Date.now(); state.coins += REWARD[a.r]; got.push(a); } });
    if (got.length) { saveState(); queue.push(...got); next(); renderHeaderAndCharacter(); }
  }
  function next() {
    if ($('ach-ov') || !queue.length) return;
    const lv = $('levelup-modal');
    if (lv && !lv.classList.contains('hidden')) { setTimeout(next, 500); return; }   // o level-up vem primeiro; as cartas esperam ele fechar
    const a = queue.shift();
    const ov = document.createElement('div');
    ov.id = 'ach-ov'; ov.className = 'chest-overlay';
    ov.innerHTML = '<div class="ach-reveal" role="dialog" aria-modal="true"><div class="ach-new">✨ NOVA CARTA DESBLOQUEADA</div>' + cardHTML(a, true) +
      '<p class="ach-reward">+' + REWARD[a.r] + ' 🪙</p><button type="button" class="chest-btn" id="ach-ok">' + (queue.length ? 'Próxima (' + queue.length + ')' : 'Coletar') + '</button></div>';
    ov.addEventListener('click', (e) => { if (e.target === ov || e.target.closest('#ach-ok')) { ov.remove(); setTimeout(next, 250); } });
    document.body.append(ov);
    launchConfetti(a.r === 'Mítico' || a.r === 'Lendário' ? 130 : 60); sfx.playRareWin();
  }
  Hooks.on('afterRender', sync);

  /* ---- aba Conquistas (cartas) ---- */
  function fillAch() {
    const pan = $('pp-troph');
    if (!pan) return;
    const old = $('achievements-grid') && $('achievements-grid').closest('.glass-card');
    if (old) old.style.display = 'none';
    let box = $('ach-cards');
    if (!box) { box = document.createElement('div'); box.id = 'ach-cards'; pan.append(box); }
    ensure();
    const n = ACH.filter((a) => state.achCards[a.id]).length;
    box.innerHTML = '<div class="glass-card rounded-3xl border border-slate-800 p-4 sm:p-5"><h3 class="font-display font-extrabold text-lg text-white">🏅 Cartas de Conquista (' + n + '/' + ACH.length + ')</h3>' +
      '<p class="text-xs text-slate-400 mb-3">Cada marco vira uma carta colecionável e paga moedas.</p><div class="ach-grid">' + ACH.map((a) => cardHTML(a, !!state.achCards[a.id])).join('') + '</div></div>';
  }

  /* ---- Meu Card ---- */
  const cardId = () => (state.cosm.card && ARCHETYPES.find((a) => a.id === state.cosm.card && state.level >= a.minLevel)) ? state.cosm.card : getArchetypeForLevel(state.level).id;
  const fOf = () => FRAMES.find((f) => f.id === state.cosm.frame) || FRAMES[0];
  const bOf = () => BGS.find((b) => b.id === state.cosm.bg) || BGS[0];

  window.cosmPick = function (kind, id) {
    ensure();
    const list = kind === 'frame' ? FRAMES : BGS, o = list.find((x) => x.id === id);
    if (!o) return;
    if (!owns(kind, o)) {
      if (o.ach) { const a = ACH.find((x) => x.id === o.ach); showToast('🔒 Desbloqueie a carta “' + a.title + '”: ' + a.hint, 'info'); return; }
      if (state.coins < o.price) { sfx.playError(); showToast('🪙 Faltam ' + (o.price - state.coins) + ' moedas para ' + o.name + '.', 'error'); return; }
      state.coins -= o.price; state.cosm.own.push(kind + ':' + o.id); sfx.playPurchase(); launchConfetti(40);
      showToast('🎨 ' + o.name + ' comprada!', 'success');
    }
    state.cosm[kind] = id; saveState(); renderHeaderAndCharacter(); fillCard();
  };
  window.cosmCard = function (id) { ensure(); state.cosm.card = id; saveState(); fillCard(); };

  function chip(kind, o, cur) {
    const ok = owns(kind, o);
    const tag = ok ? '' : (o.ach ? '🔒 conquista' : '🔒 ' + o.price + ' 🪙');
    return '<button type="button" class="cosm-chip ' + (cur === o.id ? 'on' : '') + (ok ? '' : ' lock') + '" onclick="cosmPick(\'' + kind + '\',\'' + o.id + '\')"><span class="sw" style="background:linear-gradient(135deg,' + o.c[0] + ',' + (o.c[1]) + ')"></span><b>' + o.name + '</b><small>' + tag + '</small></button>';
  }

  function fillCard() {
    const root = $('pf-card');
    if (!root) return;
    ensure();
    const f = fOf(), b = bOf(), id = cardId();
    const thumbs = ARCHETYPES.filter((a) => state.level >= a.minLevel).map((a) => '<img class="mc-th ' + (a.id === id ? 'on' : '') + '" src="img/cards/' + a.id + '.webp" alt="' + a.name + '" onclick="cosmCard(\'' + a.id + '\')">').join('');
    root.innerHTML = '<div class="glass-card rounded-3xl border border-slate-800 p-4 sm:p-5 mt-4"><h3 class="font-display font-extrabold text-lg text-white">🃏 Meu Card</h3><p class="text-xs text-slate-400 mb-3">Escolha a carta, a moldura e o fundo. Dá para baixar a imagem e postar.</p>' +
      '<div class="mc-stage bg-' + b.pat + '" style="--b1:' + b.c[0] + ';--b2:' + b.c[1] + '"><div class="mc-frame fr-' + (f.anim || 'solid') + (f.id === 'padrao' ? ' none' : '') + '" style="--f1:' + f.c[0] + ';--f2:' + f.c[1] + ';--f3:' + f.c[2] + '"><img src="img/cards/' + id + '.webp" alt="Meu card"></div></div>' +
      '<div class="mc-thumbs">' + thumbs + '</div>' +
      '<h4 class="mc-h">Molduras</h4><div class="cosm-grid">' + FRAMES.map((o) => chip('frame', o, f.id)).join('') + '</div>' +
      '<h4 class="mc-h">Fundos</h4><div class="cosm-grid">' + BGS.map((o) => chip('bg', o, b.id)).join('') + '</div>' +
      '<button type="button" class="chest-btn mt-4" onclick="exportMyCard()">⬇️ Baixar imagem do meu card</button></div>';
  }

  window.exportMyCard = function () {
    const f = fOf(), b = bOf(), id = cardId(), img = new Image();
    img.onload = () => {
      const W = 900, Hh = 1240, c = document.createElement('canvas'); c.width = W; c.height = Hh;
      const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, b.c[0]); g.addColorStop(1, b.c[1]); x.fillStyle = g; x.fillRect(0, 0, W, Hh);
      if (b.pat === 'stars' || b.pat === 'aurora' || b.pat === 'gold') { x.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 90; i++) x.fillRect((i * 389) % W, (i * 677) % Hh, 2, 2); }
      const pad = f.id === 'padrao' ? 0 : 26, cw = 660, ch = 880, cx = (W - cw) / 2, cy = 120;
      if (pad) { const fg = x.createLinearGradient(cx, cy, cx + cw, cy + ch); fg.addColorStop(0, f.c[0]); fg.addColorStop(.5, f.c[1]); fg.addColorStop(1, f.c[2]); x.fillStyle = fg; x.beginPath(); x.roundRect(cx - pad, cy - pad, cw + pad * 2, ch + pad * 2, 30); x.fill(); }
      x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, pad ? 14 : 0); x.clip(); x.drawImage(img, cx, cy, cw, ch); x.restore();
      x.fillStyle = '#e2e8f0'; x.font = '700 40px sans-serif'; x.textAlign = 'center'; x.fillText('A Grande Escalada do Wojak', W / 2, 70);
      x.fillStyle = '#94a3b8'; x.font = '600 30px sans-serif'; x.fillText('Nível ' + state.level + ' • ' + getArchetypeForLevel(state.level).name, W / 2, 1120);
      try { c.toBlob((bl) => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'meu-card-wojak.png'; a.click(); showToast('⬇️ Imagem baixada!', 'success'); }); }
      catch (e) { showToast('Para baixar, abra o jogo por um servidor (localhost) ou pelo site publicado.', 'info'); }
    };
    img.src = 'img/cards/' + id + '.webp';
  };

  window.openMyCard = function () { switchTab('perfil'); setTimeout(() => { const b = document.querySelector('[data-pp=card]'); if (b) b.click(); }, 60); };

  Hooks.on('afterRenderProfile', () => { fillAch(); fillCard(); });
  Hooks.on('afterInit', () => { ensure(); sync(); });
})();
