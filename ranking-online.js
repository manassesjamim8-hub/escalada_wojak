// Ranking global: envia eventos (só de quem marcou "aparecer no ranking") e mostra a semana.
// Os pontos são calculados no servidor (server/migrations/002_ranking.sql); aqui nada é pontuado.
(function () {
  const KEY = 'wojak-sync', $ = (id) => document.getElementById(id);
  const load = () => { try { return Object.assign({ seen: {}, done: {}, out: [] }, JSON.parse(localStorage.getItem(KEY))); } catch (e) { return { seen: {}, done: {}, out: [] }; } };
  const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const opted = () => { try { return localStorage.getItem('wojak-optin') === '1'; } catch (e) { return false; } };
  const day = () => new Date().toLocaleDateString('sv');
  let busy = false, lastErr = '', sent = 0;

  function scan() {
    if (!opted() || typeof state === 'undefined' || !Array.isArray(state.tasks)) return;
    const s = load();
    for (const t of state.tasks) {
      const rec = t.type !== 'unica', key = rec ? t.id + ':' + day() : t.id;
      if (!t.completed && !s.seen[key]) {
        s.seen[key] = 1;
        s.out.push({ p_cid: crypto.randomUUID(), p_type: 'task_created', p_task: key, p_title: rec ? null : String(t.title || '').slice(0, 80), p_diff: t.difficulty });
      } else if (t.completed && !s.done[key]) {
        if (s.seen[key]) s.out.push({ p_cid: crypto.randomUUID(), p_type: 'task_completed', p_task: key, p_title: null, p_diff: null });
        s.seen[key] = s.done[key] = 1;
      }
    }
    for (const k of Object.keys(s.seen)) if (k.includes(':') && !k.endsWith(':' + day())) { delete s.seen[k]; delete s.done[k]; }
    s.out = s.out.slice(-500);
    save(s);
  }

  async function flush() {
    if (busy) return;
    if (!opted() || !window.WojakAuth || !(await WojakAuth.ready())) return;
    busy = true;
    try {
      let s = load();
      while (s.out.length) {
        const { error } = await WojakAuth.rpc('log_event', s.out[0]);
        if (error) { lastErr = error.message || String(error.code); break; }
        lastErr = ''; sent++;
        s = load(); s.out.shift(); save(s);
      }
    } finally { busy = false; }
  }
  const sync = () => { scan(); flush(); };

  async function show() {
    const box = $('rk-list'), msg = $('rk-msg');
    if (!box) return;
    scan(); await flush();
    const d = $('rk-diag');
    if (d) d.textContent = opted() ? 'Envio: ' + sent + ' enviados agora, ' + load().out.length + ' na fila' + (lastErr ? '. Erro: ' + lastErr : '.') : 'Você ainda não marcou a opção de aparecer no ranking.';
    if (!window.WojakAuth || !(await WojakAuth.ready())) { msg.textContent = 'Entre com uma conta e marque a opção de aparecer no ranking para participar.'; box.textContent = ''; return; }
    const { data, error } = await WojakAuth.rpc('weekly_ranking');
    if (error) { msg.textContent = 'Ranking indisponível agora.'; return; }
    msg.textContent = data.length ? 'Semana atual (segunda a domingo, horário de Brasília).' : 'Ninguém pontuou ainda nesta semana.';
    box.textContent = '';
    for (const r of data) {
      const li = document.createElement('li');
      li.className = 'flex justify-between text-sm py-1 ' + (r.me ? 'text-amber-300 font-bold' : 'text-slate-200');
      const a = document.createElement('span'), b = document.createElement('span');
      a.textContent = r.pos + '. ' + r.nickname + (r.me ? ' (você)' : '');
      b.textContent = r.points + ' pts';
      li.append(a, b); box.append(li);
    }
  }

  window.WojakRanking = { sync, show };
  Hooks.on('afterRender', () => { try { sync(); } catch (e) {} });
  Hooks.on('afterSwitchTab', () => { const t = $('tab-ranking'); if (t && !t.classList.contains('hidden')) show(); });
  setInterval(flush, 60000);
  document.addEventListener('DOMContentLoaded', () => setTimeout(sync, 3000));
})();
