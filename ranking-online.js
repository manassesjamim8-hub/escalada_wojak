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
      const rec = t.type === 'diaria', key = rec ? t.id + ':' + day() : t.id;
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
      if (typeof state !== 'undefined' && state.level && s.lvl !== state.level) {
        const { error } = await WojakAuth.db().from('players').update({ level: state.level }).not('id', 'is', null);
        if (!error) { s.lvl = state.level; save(s); }
      }
      while (s.out.length) {
        const { error } = await WojakAuth.rpc('log_event', s.out[0]);
        if (error) { lastErr = error.message || String(error.code); break; }
        lastErr = ''; sent++;
        s = load(); s.out.shift(); save(s);
      }
    } finally { busy = false; }
  }
  const sync = () => { scan(); flush(); };

  const vis = () => { const t = $('tab-ranking'); return !!t && !t.classList.contains('hidden') && !document.hidden; };
  async function show() {
    const box = $('rk-list'), msg = $('rk-msg');
    if (!box) return;
    if (!window.WojakAuth || !(await WojakAuth.ready())) { msg.textContent = 'Entre com uma conta para participar do ranking.'; box.textContent = ''; return; }
    scan(); await flush();
    if (!opted()) { msg.textContent = 'Você saiu do ranking. Para voltar, marque a opção no cartão Conta.'; box.textContent = ''; return; }
    const { data, error } = await WojakAuth.rpc('weekly_ranking');
    if (error) { msg.textContent = 'Ranking indisponível agora.'; return; }
    msg.textContent = data.length ? 'Semana atual (segunda a domingo, horário de Brasília). Atualiza sozinho.' : 'Ninguém pontuou ainda nesta semana. Conclua uma missão!';
    box.textContent = '';
    for (const r of data) {
      const arch = getArchetypeForLevel(r.level || 1), tier = ARCHETYPES.indexOf(arch) / (ARCHETYPES.length - 1);
      const li = document.createElement('li');
      li.className = 'rk-row' + (r.me ? ' me' : '');
      const pos = document.createElement('div'); pos.className = 'rk-pos'; pos.textContent = ['🥇', '🥈', '🥉'][r.pos - 1] || r.pos;
      const av = document.createElement('div');
      av.className = 'rk-av' + (tier >= 0.3 ? ' t2' : '') + (tier >= 0.6 ? ' t3' : '') + (tier >= 0.85 ? ' t4' : '');
      av.style.setProperty('--c', arch.color); av.style.setProperty('--t', tier.toFixed(2));
      const inner = document.createElement('div'); inner.className = 'rk-in'; inner.innerHTML = getWojakSVG(arch.id);   // arte do jogo, sem texto do usuário
      av.append(inner);
      const info = document.createElement('div'); info.className = 'rk-info';
      const b = document.createElement('b'); b.textContent = r.nickname + (r.me ? ' (você)' : '');
      const sm = document.createElement('small'); sm.textContent = 'Nv. ' + (r.level || 1) + ' · ' + arch.name;
      info.append(b, sm);
      const pts = document.createElement('div'); pts.className = 'rk-pts'; pts.textContent = r.points + ' pts';
      li.append(pos, av, info, pts); box.append(li);
    }
  }

  window.WojakRanking = { sync, show };
  Hooks.on('afterRender', () => { try { sync(); } catch (e) {} });
  Hooks.on('afterSwitchTab', () => { const t = $('tab-ranking'); if (t && !t.classList.contains('hidden')) show(); });
  setInterval(() => { vis() ? show() : flush(); }, 30000);
  document.addEventListener('DOMContentLoaded', () => setTimeout(sync, 3000));
})();
