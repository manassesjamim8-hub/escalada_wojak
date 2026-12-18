/* save.js — persistência segura: versão do save + migrações, backup em arquivo,
   importação validada, recuperação de save corrompido e ferramentas de desenvolvedor (?dev=1). */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const SCHEMA = 6;
  window.DEV = /[?&]dev(=|&|$)/.test(location.search);
  if (window.DEV && $('dev-tools')) $('dev-tools').classList.remove('hidden');

  /* ---------- migrações (cada uma roda uma única vez, em ordem) ---------- */
  const MIGRATIONS = {
    2: (s, msgs) => {                       // adereços viraram relíquias
      const n = (s.unlockedAccessories || []).length;
      if (n) { s.coins = (s.coins || 0) + n * 100; msgs.push('🎁 Seus ' + n + ' adereços antigos viraram +' + (n * 100) + ' 🪙.'); }
      s.equippedAccessory = null;
    },
    3: (s, msgs) => {                       // simplificação de mecânicas
      const valid = new Set((window.RELICS || []).map((r) => r.id));
      let refund = 0;
      s.relics = s.relics || {}; s.relicsSeen = s.relicsSeen || {};
      if (valid.size) {
        Object.keys(s.relics).forEach((id) => { if (!valid.has(id)) { refund += 40 * (s.relics[id] || 1); delete s.relics[id]; } });
        Object.keys(s.relicsSeen).forEach((id) => { if (!valid.has(id)) delete s.relicsSeen[id]; });
      }
      if (s.vault > 0) refund += s.vault;
      s.vault = 0;
      if (refund) { s.coins = (s.coins || 0) + refund; msgs.push('🧹 Mecânicas simplificadas: cofre e relíquias antigas viraram +' + refund + ' 🪙.'); }
      ['luckNext', 'rerollArmed', 'focusBoostUntil', 'vaultBoostUntil', 'chestDay', 'lastChestDate', 'combo', 'lastGrantAt'].forEach((k) => { delete s[k]; });
      if (s.isVip) { s.isVip = false; s.activeTheme = 'default'; }     // VIP só existirá por pagamento real
    },
    4: (s) => {                             // fim do sistema de “honra” do lado do cliente
      ['honorScore', 'isSandboxFlagged', 'auditLog', 'lastTimestampSeen', '_accMigrated', '_simplified'].forEach((k) => { delete s[k]; });
      (s.friends || []).forEach((f) => { if (f && typeof f === 'object') { delete f.honorScore; delete f.isSandboxFlagged; } });
    },
    5: (s, msgs) => {                       // Contrato de Disciplina com regras novas: contratos antigos são devolvidos
      if (s.stake && !s.stake.signedAt) {
        if (!s.stake.resolved) s.coins = (s.coins || 0) + (s.stake.amount || 0);
        s.stake = null;
        msgs.push('🤝 O Contrato de Disciplina ganhou regras novas. Sua aposta antiga foi devolvida.');
      }
    },
    6: (s) => { delete s.friends; }         // “Amigos por código” saiu: o ranking global substitui
  };

  window.migrateState = function (target) {
    const s = target || state;
    let v = s.schemaVersion;
    if (typeof v !== 'number') v = s._simplified ? 3 : s._accMigrated ? 2 : 1;   // saves das versões 16 e 17
    const msgs = [];
    while (v < SCHEMA) { v += 1; if (MIGRATIONS[v]) MIGRATIONS[v](s, msgs); }
    s.schemaVersion = SCHEMA;
    if (msgs.length) { s._migMsgs = (s._migMsgs || []).concat(msgs); }
    return s;
  };

  /* ---------- limpeza de dados vindos de fora ---------- */
  const BAD = new Set(['__proto__', 'constructor', 'prototype']);
  function scrub(v, depth) {
    if (depth > 6) return undefined;
    if (v === null || typeof v === 'boolean') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? Math.max(-1e12, Math.min(1e12, v)) : 0;
    if (typeof v === 'string') return v.slice(0, 300);
    if (Array.isArray(v)) return v.slice(0, 500).map((x) => scrub(x, depth + 1)).filter((x) => x !== undefined);
    if (typeof v === 'object') {
      const out = {};
      Object.keys(v).slice(0, 400).forEach((k) => { if (!BAD.has(k)) { const c = scrub(v[k], depth + 1); if (c !== undefined) out[k] = c; } });
      return out;
    }
    return undefined;
  }
  const num = (v, min, max, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : d);
  const opts = (id) => [...document.querySelectorAll('#' + id + ' option')].map((o) => o.value);

  function cleanImported(raw) {
    const o = scrub(raw, 0);
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('Formato inválido');
    if (typeof o.level !== 'number' || !Array.isArray(o.tasks)) throw new Error('Não parece um backup do jogo');
    const allowed = new Set([...Object.keys(DEFAULT_STATE), 'relics', 'relicsSeen', 'spinPity', 'totalSpins', 'achCards', 'cosm', 'dayPts', 'coinBoostUntil',
      'bossBoostUntil', 'doubleXpUntil', 'firstWinDate', 'lastTicketTask', 'schemaVersion', 'shields', 'tickets', 'unlockedAccessories', 'activityLog', 'onboarded', 'todayPlan']);
    const out = {};
    Object.keys(o).forEach((k) => { if (allowed.has(k)) out[k] = o[k]; });
    out.level = Math.round(num(out.level, 1, 1000, 1));
    ['xp', 'totalXp', 'coins', 'tickets', 'streak', 'bestStreak', 'shields'].forEach((k) => { if (k in out) out[k] = Math.round(num(out[k], 0, 1e9, 0)); });
    const cats = typeof CATEGORY_CONFIG === 'object' ? Object.keys(CATEGORY_CONFIG) : [];
    const diffs = opts('task-difficulty-input'), types = opts('task-type-input');
    out.tasks = out.tasks.slice(0, 300).filter((t) => t && typeof t === 'object').map((t, i) => ({
      id: String(t.id || 'task_imp_' + i).slice(0, 60),
      title: String(t.title || 'Missão').slice(0, 120),
      category: cats.includes(t.category) ? t.category : (cats[0] || 'mente'),
      difficulty: diffs.includes(t.difficulty) ? t.difficulty : (diffs[0] || 'facil'),
      type: types.includes(t.type) ? t.type : (types[0] || 'unica'),
      completed: !!t.completed,
      createdAt: num(t.createdAt, 0, 4e12, Date.now()),
      born: num(t.born, 0, 4e12, num(t.createdAt, 0, 4e12, Date.now())),
      ...(Array.isArray(t.days) ? { days: [...new Set(t.days.filter((n) => Number.isInteger(n) && n >= 0 && n <= 6))].slice(0, 7) } : {}),
      subtasks: (Array.isArray(t.subtasks) ? t.subtasks : []).slice(0, 12).map((st) => ({ text: String((st && st.text) || '').slice(0, 80), done: !!(st && st.done), rewarded: !!(st && st.rewarded), late: !!(st && st.late) }))
    }));
    out.isVip = false;                       // VIP nunca vem de arquivo
    return out;
  }

  function applyImport(text) {
    try {
      if (!text || text.length > 1.5 * 1024 * 1024) throw new Error('Arquivo vazio ou grande demais');
      let parsed = JSON.parse(text.trim());
      if (parsed && parsed.app === 'a-grande-escalada-do-wojak' && parsed.state) parsed = parsed.state;
      const clean = cleanImported(parsed);
      if (!window.confirm('Isso vai SUBSTITUIR o progresso atual pelo do backup. Continuar?')) return;
      const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
      state = { ...base, ...clean,
        attributes: { ...base.attributes, ...(clean.attributes || {}) },
        boss: { ...base.boss, ...(clean.boss || {}) },
        stats: { ...base.stats, ...(clean.stats || {}) } };
      migrateState(state); delete state._migMsgs;
      saveState(); renderAll();
      try { closeSettingsModal(); } catch (e) {}
      showToast('📥 Backup restaurado com sucesso!', 'success');
    } catch (err) {
      sfx.playError();
      showToast('❌ Backup inválido: ' + (err && err.message ? err.message : 'arquivo corrompido') + '.', 'error');
    }
  }

  window.exportSaveData = function () {
    const payload = JSON.stringify({ app: 'a-grande-escalada-do-wojak', schemaVersion: SCHEMA, exportedAt: new Date().toISOString(), state });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
    a.download = 'wojak-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast('💾 Backup baixado! Guarde o arquivo em local seguro.', 'success');
  };
  window.importSaveData = function () { const f = $('backup-file-input'); if (f) f.click(); };
  window.importSaveFromText = function () { const t = window.prompt('Cole aqui o código JSON do seu backup:'); if (t) applyImport(t); };
  const fileInput = $('backup-file-input');
  if (fileInput) fileInput.addEventListener('change', () => {
    const f = fileInput.files && fileInput.files[0]; fileInput.value = '';
    if (!f) return;
    if (f.size > 1.5 * 1024 * 1024) { showToast('❌ Arquivo grande demais para ser um backup.', 'error'); return; }
    const r = new FileReader(); r.onload = () => applyImport(String(r.result)); r.onerror = () => showToast('❌ Não foi possível ler o arquivo.', 'error'); r.readAsText(f);
  });
  window.__applyImportForTest = applyImport;

  /* ---------- inicialização ---------- */
  Hooks.on('beforeInit', () => { migrateState(); saveState(); }, -100);   // primeiro de tudo: leva o save à versão atual
  Hooks.on('afterInit', () => {
    if (window.__recoveredSave) setTimeout(() => showToast('⚠️ Seu save estava corrompido. Guardei uma cópia de segurança e você recomeçou do zero.', 'error'), 1500);
  });
})();
