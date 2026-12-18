/* contract.js — Contrato de Disciplina.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   11. DISCIPLINE STAKE CONTRACT
   ========================================================================= */
/* ---- Contrato de Disciplina ----
   Regras: só valem missões CRIADAS pelo menos 1 h antes de firmar o contrato (planejadas, não improvisadas);
   meta = 120% da sua média de missões/dia dos últimos 7 dias (mín. 2, máx. 8);
   aposta de até 30% das suas moedas; pagamento total de 1,5x a aposta. */
const STAKE_MIN_AGE_MS = 60 * 60 * 1000;
const STAKE_BETS = [50, 100, 200];

function stakePayout(amount) { return Math.floor(amount * 1.5); }

function isPlannedForStake(task) {
  const st = state.stake;
  return !!(st && st.signedAt && (task.born || task.createdAt || 0) <= st.signedAt - STAKE_MIN_AGE_MS);
}

function stakeAverage() {
  let total = 0;
  for (let i = 1; i <= 7; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    total += (state.activityLog && state.activityLog[key]) || 0;
  }
  return total / 7;
}

function stakeTarget() { return Math.max(2, Math.min(8, Math.ceil(stakeAverage() * 1.2))); }

function plannedPendingCount() {
  const limit = Date.now() - STAKE_MIN_AGE_MS;
  return state.tasks.filter(t => !t.completed && (t.born || t.createdAt || 0) <= limit && isDueToday(t)).length;
}

function maxStakeBet() { return Math.floor(state.coins * 0.3); }

function renderStakeWidget() {
  const box = document.getElementById('stake-widget-body');
  const badge = document.getElementById('stake-status-badge');
  if (!box || !badge) return;

  const today = getTodayDateStr();
  const st = state.stake;
  if (st && st.date === today) {
    const done = st.done || 0;
    if (st.resolved) {
      badge.textContent = '✅ Cumprido';
      badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300';
      box.innerHTML = `<p class="text-emerald-300 font-bold">Você cumpriu as ${st.targetTasks} missões planejadas e recebeu +${stakePayout(st.amount)} 🪙!</p>`;
    } else {
      const left = st.targetTasks - done;
      const at = new Date(st.signedAt - STAKE_MIN_AGE_MS).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const risk = plannedPendingCount() < left ? `<p class="text-[11px] text-red-300 font-bold mt-1">⚠️ Restam só ${plannedPendingCount()} missões planejadas pendentes. Faltam ${left}.</p>` : '';
      badge.textContent = `Em andamento (${done}/${st.targetTasks})`;
      badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300';
      box.innerHTML = `<p>Aposta de <strong>${st.amount} 🪙</strong>: conclua <strong>${left}</strong> ${plural(left, 'missão <strong>planejada</strong>', 'missões <strong>planejadas</strong>')} para receber <strong>${stakePayout(st.amount)} 🪙</strong>.</p>
        <p class="text-[11px] text-slate-400 mt-1">Só contam missões criadas antes das ${at}.</p>${risk}`;
    }
  } else {
    const target = stakeTarget(), planned = plannedPendingCount(), avg = stakeAverage();
    const max = maxStakeBet(), canPlan = planned >= target;
    badge.textContent = 'Disponível';
    badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300';
    const info = `<p class="text-[11px] text-slate-300">Meta de hoje: <strong>${target} missões</strong> <span class="text-slate-500">(120% da sua média de ${avg.toFixed(1).replace('.', ',')}/dia nos últimos 7 dias)</span>.</p>
      <p class="text-[11px] mt-1 ${canPlan ? 'text-slate-400' : 'text-amber-300 font-bold'}">Missões planejadas (criadas há mais de 1 h): <strong>${planned}</strong>${canPlan ? '' : ` — você precisa de ${target}. Planeje missões agora e aposte mais tarde.`}</p>`;
    const buttons = STAKE_BETS.map(b => {
      const ok = canPlan && b <= max;
      const why = !canPlan ? '' : (b > max ? `<span class="block text-[9px] opacity-70">precisa de ${Math.ceil(b / 0.3)} 🪙</span>` : '');
      return `<button ${ok ? `onclick="createDisciplineStake(${b})"` : 'disabled'} class="px-3 py-1.5 rounded-xl font-black text-[11px] transition ${ok ? 'bg-amber-500 hover:bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}">${b} 🪙 → ${stakePayout(b)} 🪙${why}</button>`;
    }).join('');
    box.innerHTML = `${info}<div class="flex flex-wrap gap-2 mt-2">${buttons}</div>
      <p class="text-[10px] text-slate-500 mt-1.5">Aposta limitada a 30% das suas moedas. Pagamento de 1,5x se cumprir; se falhar, perde a aposta.</p>`;
  }
}

function createDisciplineStake(amount) {
  const today = getTodayDateStr();
  const target = stakeTarget();
  const fail = (msg) => { sfx.playError(); showToast(msg, 'error'); };
  if (state.stake && state.stake.date === today) return fail('❌ Você já firmou um contrato hoje.');
  if (!STAKE_BETS.includes(amount)) return fail('❌ Valor de aposta inválido.');
  if (amount > maxStakeBet()) return fail(`❌ Aposta máxima: 30% das suas moedas (${maxStakeBet()} 🪙).`);
  if (plannedPendingCount() < target) return fail(`❌ Você precisa de ${target} missões criadas há mais de 1 hora. Planeje primeiro.`);
  state.coins -= amount;
  state.stake = { date: today, amount, targetTasks: target, resolved: false, signedAt: Date.now(), done: 0 };
  sfx.playPurchase();
  saveState();
  renderAll();
  showToast(`🤝 Contrato firmado! Conclua ${target} missões planejadas hoje para receber ${stakePayout(amount)} moedas.`, 'success');
}
