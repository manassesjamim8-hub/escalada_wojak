/* state.js — Estado da aplicação, persistência e verificação de integridade.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   4. APPLICATION STATE & PERSISTENCE
   ========================================================================= */
const STORAGE_KEY = 'wojak_grande_escalada_v1';

function getTodayDateStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getWeekKeyStr() {
  const d = new Date();
  const firstDay = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil((((d - firstDay) / 86400000) + firstDay.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
}

function getDailyXpCap() {
  return (typeof state !== 'undefined' && state.isVip) ? 2000 : 1200;
}

const DEFAULT_STATE = {
  username: 'Guerreiro_Anon',
  bio: 'Construindo disciplina um dia de cada vez na Grande Escalada.',
  level: 1,
  xp: 0,
  totalXp: 0,
  coins: 100,
  tickets: 1,
  isVip: false,
  activeTheme: 'default',
  ticketBuyWeek: '',
  ticketBoughtThisWeek: 0,
  adTicketsDate: '',
  adTicketsClaimedToday: 0,
  streak: 1,
  bestStreak: 1,
  shields: 0,
  lastActiveDate: getTodayDateStr(),
  completedTodayCount: 0,
  dailyXpEarned: 0,
  doubleXpUntil: 0,
  soundMuted: false,
  stake: null,
  attributes: { shape: 0, intelecto: 0, grind: 0, aura: 0 },
  boss: { name: 'O Procrastinador Supremo', emoji: '🦥', hp: 1000, maxHp: 1000, tier: 1 },
  stats: { tasksDone: 0, crits: 0, bosses: 0 },
  activityLog: {},
  tasks: [
    {
      id: 't1',
      title: 'Beber 2 litros de água e sair do quarto para ver o sol',
      category: 'aura',
      difficulty: 'facil',
      type: 'diaria',
      completed: false,
      createdAt: Date.now() - 120000,
      subtasks: [
        { text: 'Tomar 500ml ao acordar', done: false },
        { text: '10 minutos de luz solar natural', done: false }
      ]
    },
    { id: 't2', title: 'Treinar pesado na academia ou fazer 45min de cardio', category: 'shape', difficulty: 'media', type: 'diaria', completed: false, createdAt: Date.now() - 120000, subtasks: [] },
    { id: 't3', title: 'Estudar / Ler por 1 hora sem olhar o celular', category: 'intelecto', difficulty: 'media', type: 'diaria', completed: false, createdAt: Date.now() - 120000, subtasks: [] },
    { id: 't4', title: 'Organizar finanças e quitar pendências importantes', category: 'grind', difficulty: 'dificil', type: 'unica', completed: false, createdAt: Date.now() - 120000, subtasks: [] }
  ],
  customRewards: [
    { id: 'cr1', title: '🎮 1 Hora de Videogame / Série sem culpa', cost: 120 },
    { id: 'cr2', title: '🍔 Pedir um Lanche / Pizza no fim de semana', cost: 450 },
    { id: 'cr3', title: '😴 Tirar um cochilo épico à tarde', cost: 90 }
  ]
};

let state = loadState();
let currentTab = 'dashboard';
let currentTaskFilter = 'todas';

function loadState() {
  const fresh = () => JSON.parse(JSON.stringify(DEFAULT_STATE));
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fresh();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('formato');
    return {
      ...fresh(),
      ...parsed,
      attributes: { ...DEFAULT_STATE.attributes, ...(parsed.attributes || {}) },
      boss: { ...DEFAULT_STATE.boss, ...(parsed.boss || {}) },
      stats: { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) }
    };
  } catch (e) {
    // save corrompido: guarda uma cópia para recuperação em vez de apagar em silêncio
    try { if (raw) { localStorage.setItem(STORAGE_KEY + '_corrompido', raw); window.__recoveredSave = true; } } catch (x) {}
    return fresh();
  }
}

let saveWarned = false;
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    if (!saveWarned) {
      saveWarned = true;
      try { showToast('⚠️ Não foi possível salvar (armazenamento cheio ou bloqueado). Baixe um backup em Configurações.', 'error'); } catch (x) {}
    }
  }
}

/* =========================================================================
   4B. ANTI-CHEAT & INTEGRITY ENGINE
   ========================================================================= */
let lastTaskActionTime = 0;

function getAttributeLevel(attrName) {
  const rawXp = (state.attributes && state.attributes[attrName]) || 0;
  return Math.floor(Math.sqrt(rawXp / 80)) + 1;
}

function getPassiveTalents() {
  const shapeLvl = getAttributeLevel('shape');
  const intLvl = getAttributeLevel('intelecto');
  const grindLvl = getAttributeLevel('grind');
  const auraLvl = getAttributeLevel('aura');
  return {
    bossDmgBonusPct: Math.min(100, (shapeLvl - 1) * 5),
    pomodoroXpBonusPct: Math.min(100, (intLvl - 1) * 6),
    coinsBonusPct: Math.min(100, (grindLvl - 1) * 5) + (state.isVip ? 15 : 0),
    critChanceBonusPct: Math.min(23, (auraLvl - 1) * 1.5)
  };
}

function checkDailyRolloverCore() {
  const today = getTodayDateStr();
  if (state.lastActiveDate !== today) {
    const lastDate = new Date(state.lastActiveDate + 'T00:00:00');
    const currDate = new Date(today + 'T00:00:00');
    const diffDays = Math.round((currDate - lastDate) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      saveState();
      return;
    }

    if (state.stake && state.stake.date === state.lastActiveDate && !state.stake.resolved) {
      const done = state.stake.done || 0;
      if (done >= state.stake.targetTasks) {
        const payout = stakePayout(state.stake.amount);
        state.coins += payout;
        showToast(`🤝 Contrato cumprido ontem! Você recebeu +${payout} moedas.`, 'success');
      } else {
        showToast(`💸 Contrato não cumprido (${done}/${state.stake.targetTasks} missões planejadas): você perdeu ${state.stake.amount} moedas.`, 'error');
      }
      state.stake = null;
    }

    if (diffDays === 1) {
      if (state.completedTodayCount > 0) {
        state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      } else if (state.shields > 0) {
        state.shields -= 1;
        showToast('🛡️ Escudo de Ofensiva ativado! Sua ofensiva foi salva.', 'info');
      } else {
        state.streak = 1;
      }
    } else if (diffDays > 1) {
      if (state.shields > 0) {
        state.shields -= 1;
        showToast('🛡️ Escudo de Ofensiva absorveu sua ausência!', 'info');
      } else {
        state.streak = 1;
      }
    }

    state.tasks.forEach(t => {
      if (t.type === 'diaria') {
        if (!t.born) t.born = t.createdAt || Date.now();   // data em que o hábito foi criado de verdade
        t.completed = false;
        t.createdAt = Date.now() - 120000;
        if (t.subtasks) t.subtasks.forEach(st => st.done = false);
      }
    });

    state.completedTodayCount = 0;
    state.dailyXpEarned = 0;
    state.lastActiveDate = today;
    saveState();
  }
}

function checkDailyRollover() {
  const ctx = { changing: state.lastActiveDate !== getTodayDateStr(), streakBefore: state.streak };
  checkDailyRolloverCore();
  Hooks.run('afterRollover', ctx);
}
