/* data.js — Curva de XP e dados do jogo.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   3. XP CURVE & GAME DATA
   ========================================================================= */
function getXPRequiredForLevel(level) {
  return Math.floor(85 + 24 * Math.pow(level, 1.32));
}

const SUB_MILESTONES = [
  { lvl: 3,   title: '+1 🎟️ Ticket da Roleta' },
  { lvl: 5,   title: 'Novo Wojak: Desperto do Café Sem Açúcar' },
  { lvl: 10,  title: 'Novo Wojak: Nostálgico de Madrugada' },
  { lvl: 15,  title: 'Novo Wojak: Caminhante do Amanhecer' },
  { lvl: 20,  title: 'Novo Wojak: Aprendiz da Planilha & Água' },
  { lvl: 25,  title: 'Novo Wojak: Apreciador de Sol' },
  { lvl: 30,  title: 'Novo Wojak: Cultivador de Paz Interior' },
  { lvl: 35,  title: 'Novo Wojak: Operário da Dopamina' },
  { lvl: 40,  title: 'Novo Wojak: Engenheiro do Foco Profundo' },
  { lvl: 45,  title: 'Novo Wojak: Sobrevivente do Boletão' },
  { lvl: 50,  title: 'Elite Maromba + Reflexo Metálico ✨' },
  { lvl: 55,  title: 'Novo Wojak: Estoico de Ferro & Mármore' },
  { lvl: 60,  title: 'Novo Wojak: Membro da Elite (Erudito)' },
  { lvl: 65,  title: 'Novo Wojak: Oráculo de Três Neurônios' },
  { lvl: 70,  title: 'Soberano Chad + Aura Dourada Orbital 👑' },
  { lvl: 75,  title: 'Novo Wojak: Imperador da Própria Vontade' },
  { lvl: 85,  title: 'Novo Wojak: Magnata da Cripto-Ilusão' },
  { lvl: 90,  title: 'Novo Wojak: Arquiteto da Matriz' },
  { lvl: 95,  title: 'Novo Wojak: Monge do Vazio' },
  { lvl: 100, title: 'Singularidade Cósmica + Borda Arco-Íris ∞' }
];

function getNextMilestone(level) {
  return SUB_MILESTONES.find(m => m.lvl > level) || { lvl: level + 5, title: `Ascensão Cósmica +${level - 95}` };
}

function getTotalXPAtLevelStart(level) {
  let sum = 0;
  for (let i = 1; i < level; i++) {
    sum += getXPRequiredForLevel(i);
  }
  return sum;
}

const DIFFICULTY_CONFIG = {
  facil:   { label: 'Fácil', xp: 30,  coins: 15,  dmg: 60,  badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  media:   { label: 'Média', xp: 70,  coins: 35,  dmg: 140, badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  dificil: { label: 'Difícil', xp: 160, coins: 80, dmg: 320, badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
  epica:   { label: 'Épica', xp: 400, coins: 200, dmg: 750, badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' }
};

const CATEGORY_CONFIG = {
  shape:     { label: 'Shape',     icon: '💪', color: 'text-rose-400',    bg: 'bg-rose-500/10 border-rose-500/25' },
  intelecto: { label: 'Intelecto', icon: '🧠', color: 'text-sky-400',     bg: 'bg-sky-500/10 border-sky-500/25' },
  grind:     { label: 'Grind',     icon: '💰', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/25' },
  aura:      { label: 'Aura',      icon: '☀️', color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/25' }
};

// (rivais simulados removidos: o ranking global virá com servidor; hoje a comparação é com o seu Fantasma)

const SYSTEM_SHOP_ITEMS = [
  { id: 'roulette_ticket', name: 'Ticket da Roleta de Relíquias', desc: 'Gire a Roleta e ganhe relíquias: XP dobrado, moedas extras, dano no chefe e bônus permanentes (limite 2/semana). Você também ganha tickets de graça: 1 a cada 10 missões e 1 a cada 7 dias de ofensiva.', cost: 350, icon: '🎟️', type: 'ticket' }
];
