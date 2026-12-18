/* core.js — sistema de ganchos (Hooks).
   O núcleo do jogo ANUNCIA o que aconteceu (“terminei de renderizar”, “missão concluída”, “virou o dia”…)
   e cada módulo se registra para reagir. Nenhum módulo reescreve funções de outro.
   Vantagem: um erro dentro de um módulo é isolado e não derruba o resto do jogo.

   Hooks.on(nome, função, prioridade = 0)   registra (prioridade menor roda antes; empate = ordem de registro)
   Hooks.run(nome, ...args)                 dispara todos os registrados, isolando erros
   Hooks.filter(nome, valor, ...args)       passa um valor pelos registrados; cada um pode devolver o valor ajustado */
const Hooks = (() => {
  const reg = {};
  return {
    on(name, fn, prio = 0) {
      const list = (reg[name] = reg[name] || []);
      list.push({ fn, prio, n: list.length });
      list.sort((a, b) => a.prio - b.prio || a.n - b.n);
    },
    run(name, ...args) {
      (reg[name] || []).forEach((h) => { try { h.fn(...args); } catch (e) { console.error('[Hooks:' + name + ']', e); } });
    },
    filter(name, value, ...args) {
      return (reg[name] || []).reduce((v, h) => {
        try { const r = h.fn(v, ...args); return r === undefined ? v : r; } catch (e) { console.error('[Hooks:' + name + ']', e); return v; }
      }, value);
    },
    count(name) { return (reg[name] || []).length; }
  };
})();

// Plural correto em português: plural(n, 'dia', 'dias')
const plural = (n, one, many) => (Number(n) === 1 ? one : many);
