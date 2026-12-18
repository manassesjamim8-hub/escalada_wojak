// Pontuação do ranking (RANKING-REGRAS.md). Função pura: recebe o log de UM jogador,
// com `at` = horário do SERVIDOR em ms. Dias e semanas em UTC.
export const POINTS = { facil: 10, media: 20, dificil: 35, epica: 50 };
const DAY = 86400000;
const dayOf = (at) => Math.floor(at / DAY);
const weekOf = (at) => Math.floor((dayOf(at) + 3) / 7); // semana começa na segunda
const norm = (t) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();

export function score(events) {
  const tasks = new Map(), created = {}, titles = new Map(), done = new Set();
  const perDay = {}, recent = [], weeks = {};
  for (const e of [...events].sort((a, b) => a.at - b.at)) {
    const d = dayOf(e.at);
    if (e.type === 'task_created') {
      if (tasks.has(e.taskId) || !Object.hasOwn(POINTS, e.difficulty)) continue;
      created[d] = (created[d] || 0) + 1;
      if (created[d] > 30) continue;
      const key = norm(e.title), last = titles.get(key);
      titles.set(key, e.at);
      tasks.set(e.taskId, { at: e.at, difficulty: e.difficulty, dup: last !== undefined && e.at - last < 7 * DAY });
    } else if (e.type === 'task_completed') {
      const t = tasks.get(e.taskId);
      if (!t || done.has(e.taskId)) continue;
      done.add(e.taskId);
      recent.push(e.at);
      while (e.at - recent[0] >= 60000) recent.shift();
      const min = ['dificil', 'epica'].includes(t.difficulty) ? 60000 : 30000;
      if (recent.length >= 10 || t.dup || e.at - t.at < min) continue;
      const day = (perDay[d] ||= { n: 0, pts: 0 });
      const rate = day.n < 5 ? 1 : day.n < 8 ? 0.5 : 0.2;
      const pts = Math.min(Math.round(POINTS[t.difficulty] * rate), 150 - day.pts);
      day.n += 1;
      if (pts <= 0) continue;
      const w = (weeks[weekOf(e.at)] ||= { points: 0, days: new Set() });
      day.pts += pts;
      w.points += pts;
      w.days.add(d);
    }
  }
  return Object.entries(weeks).map(([week, w]) => ({
    week: Number(week), activeDays: w.days.size, points: w.points + 10 * w.days.size
  }));
}
