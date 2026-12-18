import { test } from 'node:test';
import assert from 'node:assert/strict';
import { score } from './scoring.mjs';
const T = Date.UTC(2026, 11, 14, 12); // segunda
const pair = (id, at, o = {}) => {
  const c = { type: 'task_created', taskId: id, title: o.title ?? id, difficulty: o.difficulty ?? 'media', at };
  return [c, { type: 'task_completed', taskId: id, at: at + (o.wait ?? 120000) }];
};
const pts = (ev) => score(ev)[0]?.points ?? 0;
const many = (n, o) => Array.from({ length: n }, (_, i) => pair('m' + i, T + i * 200000, o)).flat();

test('missão válida + bônus do dia', () => assert.equal(pts(pair('a', T)), 30));
test('concluída rápido demais vale zero', () => assert.equal(pts(pair('a', T, { wait: 5000 })), 0));
test('título repetido na semana vale zero', () =>
  assert.equal(pts([...pair('a', T, { title: 'Treino' }), ...pair('b', T + 3600000, { title: ' treino ' })]), 30));
test('retorno decrescente', () => assert.equal(pts(many(9, { difficulty: 'facil' })), 50 + 15 + 2 + 10));
test('teto diário de 150', () => assert.equal(pts(many(8, { difficulty: 'epica' })), 160));
test('concluir duas vezes não soma', () => { const p = pair('a', T); assert.equal(pts([...p, p[1]]), 30); });
