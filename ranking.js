/* ranking.js — Fantasma (você vs. sua melhor semana) + aviso do Ranking Global.
   Usa só dados reais do próprio jogador: activityLog (missões/dia) e dayPts (pontos padronizados/dia, sem multiplicadores). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const mondayOf = (ds) => { const d = new Date(ds + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmt(d); };
  const dow = (ds) => (new Date(ds + 'T00:00:00').getDay() + 6) % 7; // 0 = segunda

  // soma da semana até o dia da semana `upTo` (0..6)
  function sumWeek(days, upTo) {
    let t = 0, p = 0, a = 0;
    Object.keys(days).forEach((d) => { if (dow(d) <= upTo) { t += days[d].t; p += days[d].p; if (days[d].t > 0 || days[d].p > 0) a += 1; } });
    return { tasks: t, pts: p, active: a };
  }

  window.ghostStats = function () {
    const log = state.activityLog || {}, pts = state.dayPts || {};
    const weeks = {};
    new Set([...Object.keys(log), ...Object.keys(pts)]).forEach((d) => {
      const wk = mondayOf(d); (weeks[wk] = weeks[wk] || {})[d] = { t: log[d] || 0, p: pts[d] || 0 };
    });
    const today = fmt(new Date()), cur = mondayOf(today), upTo = dow(today);
    const me = sumWeek(weeks[cur] || {}, upTo);
    // melhor semana passada: maior pontuação total (ou missões, se não houver pontos ainda)
    let best = null, bestScore = -1;
    Object.keys(weeks).forEach((wk) => {
      if (wk >= cur) return;
      const full = sumWeek(weeks[wk], 6), score = full.pts * 1000 + full.tasks;
      if (score > bestScore) { bestScore = score; best = wk; }
    });
    const ghost = best ? sumWeek(weeks[best], upTo) : null;
    const ghostFull = best ? sumWeek(weeks[best], 6) : null;
    return { me, ghost, ghostFull, best, upTo };
  };

  const ROWS = [['pts', 'Pontos', '⭐'], ['tasks', 'Missões', '✅'], ['active', 'Dias ativos', '📅']];
  function verdict(g) {
    if (!g.ghost) return { line: 'Seu Fantasma nasce quando você completar uma semana. Continue!', short: 'Fantasma em formação…', quote: 'Ele ainda é só uma ideia.' };
    const d = g.me.pts - g.ghost.pts;
    if (d > 0) return { line: '⚡ Você está ' + d + ' pts À FRENTE do seu fantasma. Ele está nervoso.', short: '+' + d + ' pts à frente', quote: 'Você está vencendo o seu melhor eu.' };
    if (d < 0) return { line: '👻 Faltam ' + (-d) + ' pts para alcançar o seu fantasma. Ele não dorme.', short: (-d) + ' pts para alcançar', quote: 'Ele já fez isso na melhor semana dele.' };
    return { line: '🤝 Empate técnico com o seu fantasma. Mais uma missão decide.', short: 'Empate com o fantasma', quote: 'Está lado a lado.' };
  }

  // painel inicial (substitui o "rival" falso)
  window.renderGhostHub = function () {
    const g = ghostStats(), v = verdict(g);
    const av = $('next-rival-avatar'); if (av) av.innerHTML = '<div style="display:grid;place-items:center;height:100%;font-size:28px">👻</div>';
    const nm = $('next-rival-name'); if (nm) nm.textContent = g.ghost ? 'Seu Fantasma' : 'Fantasma em formação';
    const lv = $('next-rival-lvl'); if (lv) lv.textContent = g.ghost ? g.ghost.pts + ' pts' : '—';
    const q = $('next-rival-quote'); if (q) q.textContent = '“' + v.quote + '”';
    const ln = $('ghost-hub-line'); if (ln) ln.textContent = v.line;
  };

  function bar(a, b, color) {
    const m = Math.max(a, b, 1);
    return '<div class="gh-bar"><i style="width:' + Math.round((a / m) * 100) + '%;background:' + color + '"></i></div>';
  }

  function fill() {
    const sec = $('tab-ranking');
    if (!sec) return;
    let box = $('ghost-box');
    if (!box) { box = document.createElement('div'); box.id = 'ghost-box'; box.className = 'space-y-6'; sec.children[0].after(box); }
    const g = ghostStats(), v = verdict(g), days = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
    const rows = ROWS.map(([k, label, ic]) => {
      const a = g.me[k], b = g.ghost ? g.ghost[k] : 0;
      return '<div class="gh-row"><div class="gh-lab">' + ic + ' ' + label + '</div><div class="gh-vals"><span><b>Você</b> ' + a + '</span>' + bar(a, b, '#818cf8') +
        '<span class="gh-g"><b>👻</b> ' + (g.ghost ? b : '—') + '</span>' + (g.ghost ? bar(b, a, '#64748b') : '') + '</div></div>';
    }).join('');
    box.innerHTML =
      '<div class="glass-card rounded-3xl p-5 sm:p-6 border border-indigo-500/30"><h3 class="font-display font-extrabold text-lg text-white">👻 Seu Fantasma</h3>' +
      '<p class="text-xs text-slate-400 mb-3">Esta semana (segunda a ' + days[g.upTo] + ') contra a sua melhor semana, no mesmo recorte de dias. Pontos não contam relíquias nem bônus.</p>' + rows +
      '<p class="gh-verdict">' + v.line + '</p>' + (g.ghostFull ? '<p class="text-[11px] text-slate-500 mt-1">Melhor semana completa: ' + g.ghostFull.pts + ' pts • ' + g.ghostFull.tasks + ' missões • ' + g.ghostFull.active + ' dias ativos.</p>' : '') + '</div>' +
      '<div class="glass-card rounded-3xl p-5 sm:p-6 border border-amber-500/30"><span class="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">🌍 Em breve</span>' +
      '<h3 class="font-display font-extrabold text-lg text-white mt-2">Ranking Global</h3><p class="text-xs text-slate-400 mt-1">Pessoas do mundo todo disputando o topo, com regras feitas para não dar para burlar:</p>' +
      '<ul class="gh-list"><li>🧮 Pontos <b>calculados no servidor</b>, nunca informados pelo aparelho</li><li>📆 Temporadas semanais: quem chega agora também compete</li>' +
      '<li>⚖️ Teto diário e retorno decrescente: premia constância, não spam</li><li>🚫 Relíquias, XP em dobro e VIP <b>não contam</b> no ranking</li><li>🪪 Uma conta por pessoa, com denúncia e revisão do topo</li></ul></div>';
  }

  window.renderRanking = function () { fill(); };
  Hooks.on('afterRenderHeader', renderGhostHub);
})();
