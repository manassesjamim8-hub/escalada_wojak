/* art.js — Arquétipos e arte vetorial do Wojak (SVG).
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   1. WOJAK ARCHETYPES & CUSTOM VECTOR ART GENERATOR (SVG)
   ========================================================================= */
const ARCHETYPES = [
  {
    id: 'chorume', minLevel: 1, maxLevel: 4,
    name: 'Resto de Chorume Digital', league: 'Liga Chorume', auraClass: 'aura-chorume', color: '#71717a',
    quote: '"Preso no algoritmo às 3h da manhã, olheiras fundas e zero dopamina natural. O fundo do poço é o trampolim."',
    desc: 'O ponto de partida. Cinzento, exausto da internet, mas pronto para dar o primeiro passo.'
  },
  {
    id: 'cafe', minLevel: 5, maxLevel: 9,
    name: 'Desperto do Café Sem Açúcar', league: 'Liga Cafeína', auraClass: 'aura-cafe', color: '#d97706',
    quote: '"Ainda com olheiras, mas hoje você arrumou a cama e tomou um café amargo em vez de rolar o feed."',
    desc: 'Os primeiros sinais vitais de força de vontade começam a aparecer.'
  },
  {
    id: 'madrugada', minLevel: 10, maxLevel: 14,
    name: 'Nostálgico de Madrugada', league: 'Liga Madrugada', auraClass: 'aura-madrugada', color: '#3b82f6',
    quote: '"Caminhando na chuva com fones no ouvido, ouvindo post-punk e reorganizando a própria mente."',
    desc: 'Você saiu da inércia. Começou a criar hábitos básicos e refletir sobre o futuro.'
  },
  {
    id: 'amanhecer', minLevel: 15, maxLevel: 19,
    name: 'Caminhante do Amanhecer', league: 'Liga Alvorada', auraClass: 'aura-amanhecer', color: '#38bdf8',
    quote: '"Ver o sol nascer sem ter virado a noite jogando é uma sensação estranhamente boa."',
    desc: 'Seu ciclo circadiano agradece. A neblina mental começa a dissipar.'
  },
  {
    id: 'rotina', minLevel: 20, maxLevel: 24,
    name: 'Aprendiz da Planilha & Água', league: 'Liga Consistência', auraClass: 'aura-rotina', color: '#6366f1',
    quote: '"Garrafa de 2 litros na mesa, checklist aberto e zero desculpas esfarrapadas hoje."',
    desc: 'Você descobriu que disciplina bate motivação em qualquer dia da semana.'
  },
  {
    id: 'sol', minLevel: 25, maxLevel: 29,
    name: 'Apreciador de Sol', league: 'Liga Bloomer', auraClass: 'aura-sol', color: '#22c55e',
    quote: '"Vitamina D no rosto, camisa florida e cuidando das próprias raízes longe de drama."',
    desc: 'A nuvem cinza sumiu. Você valoriza saúde, ar livre e pequenas vitórias diárias.'
  },
  {
    id: 'zen', minLevel: 30, maxLevel: 34,
    name: 'Cultivador de Paz Interior', league: 'Liga Jardim Zen', auraClass: 'aura-zen', color: '#10b981',
    quote: '"Notificações silenciadas, samambaia regada e mente blindada contra ansiedade barata."',
    desc: 'Equilíbrio emocional sólido. Você não se abala por qualquer imprevisto.'
  },
  {
    id: 'dopamina', minLevel: 35, maxLevel: 39,
    name: 'Operário da Dopamina', league: 'Liga CLT Guerreiro', auraClass: 'aura-dopamina', color: '#0ea5e9',
    quote: '"Café passado, boné ajustado e foco cirúrgico no expediente. Nada derruba sua ética de entrega."',
    desc: 'Disciplina operacional pura. Você transforma esforço repetitivo em resultado.'
  },
  {
    id: 'engenheiro', minLevel: 40, maxLevel: 44,
    name: 'Engenheiro do Foco Profundo', league: 'Liga Deep Work', auraClass: 'aura-engenheiro', color: '#06b6d4',
    quote: '"4 horas de trabalho focado sem abrir uma única aba inútil. O algoritmo te teme."',
    desc: 'Produtividade de elite. Você faz em uma manhã o que os distraídos levam uma semana.'
  },
  {
    id: 'boleto', minLevel: 45, maxLevel: 49,
    name: 'Sobrevivente do Boletão', league: 'Liga Suburbana', auraClass: 'aura-boleto', color: '#10b981',
    quote: '"Óculos escuros, camisa polo e energético gelado: os boletos tremem quando você abre o banco."',
    desc: 'Maturidade adulta. Você encara responsabilidades financeiras sem perder a pose.'
  },
  {
    id: 'academia', minLevel: 50, maxLevel: 54,
    name: 'Membro da Elite da Academia', league: 'Liga Maromba', auraClass: 'aura-academia', color: '#f97316',
    quote: '"O ferro não mente. 100kg no supino é sempre 100kg. Seu templo agora é blindado."',
    desc: 'Força física e mental inabaláveis. Meses de consistência esculpiram sua armadura.'
  },
  {
    id: 'estoico', minLevel: 55, maxLevel: 59,
    name: 'Estoico de Ferro & Mármore', league: 'Liga Estoica', auraClass: 'aura-estoico', color: '#fb923c',
    quote: '"Marco Aurélio aprovaria seu treino de perna e sua calma diante do caos moderno."',
    desc: 'Autocontrole absoluto sobre impulsos, preguiça e validações externas.'
  },
  {
    id: 'erudito', minLevel: 60, maxLevel: 64,
    name: 'Membro da Elite (Erudito)', league: 'Liga Polímata', auraClass: 'aura-erudito', color: '#a855f7',
    quote: '"Músculos de aço e pilha de livros na mão: mente sã em corpo blindado."',
    desc: 'O equilíbrio supremo entre vigor físico e sede insaciável por conhecimento.'
  },
  {
    id: 'oraculo', minLevel: 65, maxLevel: 69,
    name: 'Oráculo de Três Neurônios', league: 'Liga Biblioteca', auraClass: 'aura-oraculo', color: '#ec4899',
    quote: '"Você já leu tanto que enxerga os padrões ocultos na matriz da realidade."',
    desc: 'Sabedoria estratégica profunda. Suas decisões são frias, calculadas e precisas.'
  },
  {
    id: 'chad', minLevel: 70, maxLevel: 74,
    name: 'Soberano da Mandíbula', league: 'Liga Chad Dourado', auraClass: 'aura-chad', color: '#eab308',
    quote: '"Sim. Eu acordei cedo, treinei, estudei, ignorei distrações e cumpri todas as metas."',
    desc: 'Lendário. Sua presença inspira respeito e sua autodisciplina virou sua identidade.'
  },
  {
    id: 'imperador', minLevel: 75, maxLevel: 84,
    name: 'Imperador da Própria Vontade', league: 'Liga Império', auraClass: 'aura-imperador', color: '#facc15',
    quote: '"Coroa de louros na cabeça e domínio total sobre o próprio tempo. Zero espaço para mediocridade."',
    desc: 'Liderança pessoal absoluta. Você dita o ritmo dos seus dias.'
  },
  {
    id: 'cripto', minLevel: 85, maxLevel: 89,
    name: 'Magnata da Cripto-Ilusão', league: 'Liga Magnata', auraClass: 'aura-cripto', color: '#f59e0b',
    quote: '"Ele comprou? Pump it. Domínio total sobre ativos, tempo e assimetrias."',
    desc: 'Mestre dos recursos e da multiplicação de resultados. Tudo que toca prospera.'
  },
  {
    id: 'arquiteto', minLevel: 90, maxLevel: 94,
    name: 'Arquiteto da Matriz', league: 'Liga Quântica', auraClass: 'aura-arquiteto', color: '#8b5cf6',
    quote: '"Você não segue mais rotinas; você programa a própria realidade em código limpo."',
    desc: 'Um passo antes da transcendência total. Maestria completa de mente e corpo.'
  },
  {
    id: 'monge', minLevel: 95, maxLevel: 99,
    name: 'Monge do Vazio', league: 'Liga Transcendental', auraClass: 'aura-monge', color: '#c084fc',
    quote: '"Além da ansiedade, além da dopamina barata. Paz absoluta e silêncio interior."',
    desc: 'Serenidade inatingível. Você não precisa de motivação; você é a própria vontade.'
  },
  {
    id: 'singularidade', minLevel: 100, maxLevel: 999999,
    name: 'A Singularidade do Meme', league: 'Liga Cósmica ∞', auraClass: 'aura-singularidade', color: '#f43f5e',
    quote: '"Você transcendeu a matéria, o algoritmo e o tempo. Uma lenda viva da Grande Escalada."',
    desc: 'O ápice absoluto atingido após mais de um ano de disciplina inquebrável.'
  }
];

function getArchetypeForLevel(level) {
  for (let i = ARCHETYPES.length - 1; i >= 0; i--) {
    if (level >= ARCHETYPES[i].minLevel) return ARCHETYPES[i];
  }
  return ARCHETYPES[0];
}

const ARCHETYPE_IMAGES = {
  chorume: 'img/chorume.png',
  cafe: 'img/cafe.png',
  madrugada: 'img/madrugada.png',
  amanhecer: 'img/amanhecer.png',
  rotina: 'img/rotina.png',
  sol: 'img/sol.png',
  zen: 'img/zen.png',
  dopamina: 'img/dopamina.png',
  engenheiro: 'img/engenheiro.png',
  boleto: 'img/boleto.png',
  academia: 'img/academia.png',
  estoico: 'img/estoico.png',
  erudito: 'img/erudito.png',
  oraculo: 'img/oraculo.png',
  chad: 'img/chad.png',
  imperador: 'img/imperador.png',
  cripto: 'img/cripto.png',
  arquiteto: 'img/arquiteto.png',
  monge: 'img/monge.png',
  singularidade: 'img/singularidade.png'
};

/* =========================================================================
   1B. COSMETIC ACCESSORIES CATALOG & AVATAR OVERLAY SYSTEM
   ========================================================================= */
function handleAvatarImgError(imgEl, archetypeId) {
  if (!imgEl || !imgEl.parentElement) return;
  imgEl.parentElement.innerHTML = getFallbackSVG(archetypeId);
}

function getWojakSVG(archetypeId) {
  const imgSrc = ARCHETYPE_IMAGES[archetypeId];
  if (!imgSrc) {
    return `<div class="w-full h-full relative">${getFallbackSVG(archetypeId)}</div>`;
  }
  return `
    <div class="w-full h-full relative">
      <div class="w-full h-full">
        <img src="${imgSrc}" alt="${archetypeId}" class="w-full h-full object-cover" onerror="handleAvatarImgError(this, '${archetypeId}')"/>
      </div>
    </div>
  `;
}

// Carta de um arquétipo para o level-up e telas de evolução; se a imagem faltar, usa o desenho vetorial
function mountArchetypeCard(stage, id, cls) {
  const arch = ARCHETYPES.find(x => x.id === id) || ARCHETYPES[0];
  const img = document.createElement('img');
  img.className = 'lv-card ' + cls; img.src = 'img/cards/' + arch.id + '.webp'; img.alt = 'Card ' + arch.name;
  img.addEventListener('error', () => {
    const box = document.createElement('div'); box.className = 'lv-card ' + cls; box.innerHTML = getWojakSVG(arch.id);
    box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'Card ' + arch.name);
    img.replaceWith(box);
  });
  stage.append(img);
}
