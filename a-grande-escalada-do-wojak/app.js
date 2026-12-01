/* =========================================================================
   0. TWEMOJI PARSER HELPER (Guarantees 100% Emoji Compatibility)
   ========================================================================= */
function parseAllEmojis(root = document.body) {
  if (typeof twemoji !== 'undefined' && root) {
    try {
      twemoji.parse(root, { folder: 'svg', ext: '.svg' });
    } catch (e) {}
  }
}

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

function getFallbackSVG(archetypeId) {
  const svgs = {
    chorume: `<svg viewBox="0 0 200 200" class="w-full h-full"><defs><radialGradient id="bgChorume" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#27272a"/><stop offset="100%" stop-color="#09090b"/></radialGradient></defs><rect width="200" height="200" fill="url(#bgChorume)"/><path d="M45 200 Q60 155 82 150 L118 150 Q140 155 155 200 Z" fill="#3f3f46" stroke="#18181b" stroke-width="3"/><path d="M68 95 C65 55, 135 55, 132 95 C134 128, 118 152, 100 152 C82 152, 66 128, 68 95 Z" fill="#71717a" stroke="#18181b" stroke-width="3"/><ellipse cx="86" cy="96" rx="10" ry="8" fill="#18181b"/><ellipse cx="115" cy="96" rx="10" ry="8" fill="#18181b"/><circle cx="86" cy="96" r="2.5" fill="#a1a1aa"/><circle cx="115" cy="96" r="2.5" fill="#a1a1aa"/><path d="M87 132 Q100 126 113 132" stroke="#18181b" stroke-width="2.5" fill="none"/></svg>`,

    cafe: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#1c1917"/><path d="M42 200 Q58 152 82 148 L118 148 Q142 152 158 200 Z" fill="#44403c" stroke="#0c0a09" stroke-width="3"/><path d="M68 92 C66 55, 134 55, 132 92 C133 125, 118 148, 100 148 C82 148, 67 125, 68 92 Z" fill="#a8a29e" stroke="#0c0a09" stroke-width="3"/><circle cx="86" cy="94" r="3" fill="#0c0a09"/><circle cx="114" cy="94" r="3" fill="#0c0a09"/><path d="M88 128 Q100 124 112 128" stroke="#0c0a09" stroke-width="2.5" fill="none"/><rect x="132" y="138" width="28" height="34" rx="4" fill="#d97706" stroke="#0c0a09" stroke-width="2.5"/><path d="M140 128 Q144 120 140 112 M150 128 Q154 120 150 112" stroke="#fafaf9" stroke-width="2" fill="none" opacity="0.7"/></svg>`,

    madrugada: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#0f172a"/><line x1="30" y1="20" x2="20" y2="55" stroke="#38bdf8" stroke-width="1.5" opacity="0.4"/><line x1="170" y1="30" x2="160" y2="65" stroke="#38bdf8" stroke-width="1.5" opacity="0.4"/><path d="M38 200 C45 155, 155 155, 162 200 Z" fill="#09090b"/><path d="M68 92 C66 56, 134 56, 132 92 C133 125, 118 148, 100 148 C82 148, 67 125, 68 92 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/><path d="M64 84 C64 42, 136 42, 136 84 C120 76, 80 76, 64 84 Z" fill="#18181b"/><circle cx="86" cy="95" r="3" fill="#0f172a"/><circle cx="115" cy="95" r="3" fill="#0f172a"/><path d="M89 128 L111 127" stroke="#0f172a" stroke-width="2.2"/></svg>`,

    amanhecer: `<svg viewBox="0 0 200 200" class="w-full h-full"><defs><linearGradient id="bgAmanh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="65%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#fde68a"/></linearGradient></defs><rect width="200" height="200" fill="url(#bgAmanh)"/><circle cx="100" cy="148" r="38" fill="#fef08a"/><path d="M40 200 C48 154, 152 154, 160 200 Z" fill="#1e293b"/><path d="M68 92 C66 56, 134 56, 132 92 C133 124, 118 146, 100 146 C82 146, 67 124, 68 92 Z" fill="#f1f5f9" stroke="#0f172a" stroke-width="3"/><circle cx="86" cy="94" r="3" fill="#0f172a"/><circle cx="114" cy="94" r="3" fill="#0f172a"/><path d="M89 124 Q100 129 111 124" stroke="#0f172a" stroke-width="2.3" fill="none"/></svg>`,

    rotina: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#1e1b4b"/><path d="M40 200 C48 154, 152 154, 160 200 Z" fill="#4338ca" stroke="#0f172a" stroke-width="3"/><path d="M68 90 C66 54, 134 54, 132 90 C133 122, 118 145, 100 145 C82 145, 67 122, 68 90 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/><circle cx="86" cy="92" r="3.2" fill="#0f172a"/><circle cx="114" cy="92" r="3.2" fill="#0f172a"/><path d="M88 122 Q100 130 112 122" stroke="#0f172a" stroke-width="2.5" fill="none"/><rect x="142" y="118" width="22" height="52" rx="6" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/><rect x="147" y="110" width="12" height="8" rx="2" fill="#0284c7"/></svg>`,

    sol: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#bae6fd"/><path d="M0 145 Q100 125 200 145 L200 200 L0 200 Z" fill="#4ade80"/><circle cx="38" cy="38" r="22" fill="#fde047"/><path d="M42 200 C50 152, 150 152, 158 200 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/><path d="M70 90 C68 52, 132 52, 130 90 C131 122, 117 145, 100 145 C83 145, 69 122, 70 90 Z" fill="#fff1f2" stroke="#0f172a" stroke-width="3"/><circle cx="87" cy="92" r="3.5" fill="#0f172a"/><circle cx="114" cy="92" r="3.5" fill="#0f172a"/><path d="M88 122 Q100 132 112 122" stroke="#0f172a" stroke-width="2.5" fill="none"/></svg>`,

    zen: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#064e3b"/><circle cx="100" cy="96" r="64" fill="#10b981" opacity="0.22"/><path d="M42 200 C50 152, 150 152, 158 200 Z" fill="#047857" stroke="#022c22" stroke-width="3"/><path d="M70 90 C68 52, 132 52, 130 90 C131 122, 117 145, 100 145 C83 145, 69 122, 70 90 Z" fill="#ecfdf5" stroke="#022c22" stroke-width="3"/><path d="M80 92 Q86 87 92 92" stroke="#022c22" stroke-width="2.5" fill="none"/><path d="M108 92 Q114 87 120 92" stroke="#022c22" stroke-width="2.5" fill="none"/><path d="M88 122 Q100 131 112 122" stroke="#022c22" stroke-width="2.5" fill="none"/></svg>`,

    dopamina: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#cbd5e1"/><path d="M40 170 C48 138, 145 138, 152 170 Z" fill="#1d4ed8"/><path d="M68 88 C66 54, 130 54, 128 88 C129 118, 115 140, 98 140 C81 140, 67 118, 68 88 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/><path d="M66 72 C66 44, 130 44, 130 72 Z" fill="#1e40af"/><circle cx="86" cy="92" r="3.5" fill="#0f172a"/><circle cx="112" cy="92" r="3.5" fill="#0f172a"/><path d="M85 118 Q99 133 113 118 Z" fill="#fff" stroke="#0f172a" stroke-width="2"/></svg>`,

    engenheiro: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#083344"/><path d="M40 200 C48 150, 152 150, 160 200 Z" fill="#0f172a" stroke="#06b6d4" stroke-width="2"/><path d="M68 88 C66 52, 134 52, 132 88 C133 122, 118 144, 100 144 C82 144, 67 122, 68 88 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/><rect x="74" y="83" width="22" height="14" rx="3" fill="none" stroke="#06b6d4" stroke-width="3"/><rect x="104" y="83" width="22" height="14" rx="3" fill="none" stroke="#06b6d4" stroke-width="3"/><line x1="96" y1="89" x2="104" y2="89" stroke="#06b6d4" stroke-width="3"/><circle cx="85" cy="90" r="2.8" fill="#0f172a"/><circle cx="115" cy="90" r="2.8" fill="#0f172a"/><path d="M89 123 Q100 130 111 123" stroke="#0f172a" stroke-width="2.5" fill="none"/></svg>`,

    boleto: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#86efac"/><rect x="0" y="0" width="200" height="115" fill="#bae6fd"/><path d="M42 200 C50 150, 150 150, 158 200 Z" fill="#1e3a8a"/><path d="M68 88 C66 50, 134 50, 132 88 C133 122, 118 145, 100 145 C82 145, 67 122, 68 88 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/><rect x="74" y="84" width="23" height="14" rx="4" fill="#09090b"/><rect x="103" y="84" width="23" height="14" rx="4" fill="#09090b"/><path d="M88 126 Q102 131 114 123" stroke="#0f172a" stroke-width="2.5" fill="none"/></svg>`,

    academia: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#334155"/><path d="M18 200 C18 145, 55 135, 75 142 L125 142 C145 135, 182 145, 182 200 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/><path d="M58 142 L74 200 L126 200 L142 142 L124 142 L100 162 L76 142 Z" fill="#09090b"/><path d="M72 86 C70 52, 130 52, 128 86 C129 116, 116 138, 100 138 C84 138, 71 116, 72 86 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/><circle cx="88" cy="88" r="3.2" fill="#0f172a"/><circle cx="113" cy="88" r="3.2" fill="#0f172a"/><path d="M89 118 Q100 125 111 118" stroke="#0f172a" stroke-width="2.5" fill="none"/></svg>`,

    estoico: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#292524"/><path d="M24 200 C28 146, 62 136, 100 136 C138 136, 172 146, 176 200 Z" fill="#e7e5e4" stroke="#1c1917" stroke-width="3"/><path d="M70 86 C68 50, 132 50, 130 86 C131 118, 117 140, 100 140 C83 140, 69 118, 70 86 Z" fill="#f5f5f4" stroke="#1c1917" stroke-width="3"/><path d="M72 108 Q100 148 128 108 L122 134 Q100 148 78 134 Z" fill="#a8a29e" stroke="#1c1917" stroke-width="2"/><circle cx="87" cy="87" r="3" fill="#1c1917"/><circle cx="113" cy="87" r="3" fill="#1c1917"/><line x1="90" y1="117" x2="110" y2="117" stroke="#1c1917" stroke-width="2.5"/></svg>`,

    erudito: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#1e1b4b"/><path d="M22 200 C22 145, 58 135, 76 142 L124 142 C142 135, 178 145, 178 200 Z" fill="#f8fafc"/><path d="M72 82 C70 50, 130 50, 128 82 C129 112, 116 134, 100 134 C84 134, 71 112, 72 82 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/><circle cx="88" cy="84" r="3" fill="#0f172a"/><circle cx="113" cy="84" r="3" fill="#0f172a"/><rect x="62" y="156" width="76" height="12" rx="2" fill="#ef4444"/><rect x="65" y="168" width="72" height="12" rx="2" fill="#3b82f6"/></svg>`,

    oraculo: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#451a03"/><path d="M40 92 C25 45, 70 15, 100 22 C130 15, 175 45, 160 92 C164 114, 142 126, 125 122 C110 128, 90 128, 75 122 C58 126, 36 114, 40 92 Z" fill="#fbcfe8" stroke="#831843" stroke-width="3"/><path d="M74 116 C74 148, 86 164, 100 164 C114 164, 126 148, 126 116" fill="#fff1f2" stroke="#0f172a" stroke-width="2.5"/><circle cx="88" cy="128" r="3" fill="#0f172a"/><circle cx="112" cy="128" r="3" fill="#0f172a"/></svg>`,

    chad: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#eab308"/><path d="M54 172 C62 146, 138 146, 146 172 Z" fill="#18181b"/><path d="M74 62 C85 45, 124 46, 132 70 L142 94 L132 98 L135 112 L126 118 L124 138 L94 146 L76 126 Z" fill="#fff7ed" stroke="#0f172a" stroke-width="3"/><path d="M70 78 C66 44, 118 36, 134 62 C122 58, 98 62, 92 78 L86 98 L72 92 Z" fill="#fde047"/><path d="M90 106 C105 102, 128 106, 136 112 C136 134, 118 148, 96 144 C86 138, 84 120, 90 106 Z" fill="#ca8a04"/><circle cx="120" cy="80" r="3" fill="#0284c7"/></svg>`,

    imperador: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#422006"/><path d="M36 200 C46 146, 154 146, 164 200 Z" fill="#fefce8" stroke="#ca8a04" stroke-width="3"/><path d="M46 148 L154 196" stroke="#dc2626" stroke-width="14"/><path d="M72 88 C70 52, 130 52, 128 88 C129 118, 116 140, 100 140 C84 140, 71 118, 72 88 Z" fill="#fffbeb" stroke="#713f12" stroke-width="3"/><path d="M66 64 Q100 44 134 64" fill="none" stroke="#facc15" stroke-width="6"/><circle cx="87" cy="90" r="3.2" fill="#713f12"/><circle cx="113" cy="90" r="3.2" fill="#713f12"/><path d="M89 120 Q100 127 111 120" stroke="#713f12" stroke-width="2.5" fill="none"/></svg>`,

    cripto: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#064e3b"/><polyline points="15,135 65,98 110,112 175,28" fill="none" stroke="#fde047" stroke-width="5"/><path d="M36 200 C46 146, 154 146, 164 200 Z" fill="#18181b"/><path d="M68 86 C66 50, 134 50, 132 86 C136 106, 126 122, 118 128 L108 148 L92 148 L82 128 C74 122, 64 106, 68 86 Z" fill="#fed7aa" stroke="#0f172a" stroke-width="3"/><circle cx="86" cy="88" r="5" fill="#fef08a"/><circle cx="114" cy="88" r="5" fill="#fef08a"/></svg>`,

    arquiteto: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#1e1b4b"/><circle cx="100" cy="100" r="76" fill="none" stroke="#8b5cf6" stroke-width="2" stroke-dasharray="6 4"/><path d="M40 200 C48 150, 152 150, 160 200 Z" fill="#312e81" stroke="#a78bfa" stroke-width="2.5"/><path d="M70 88 C68 52, 132 52, 130 88 C131 118, 117 140, 100 140 C83 140, 69 118, 70 88 Z" fill="#ede9fe" stroke="#4c1d95" stroke-width="3"/><circle cx="87" cy="90" r="3.5" fill="#7c3aed"/><circle cx="113" cy="90" r="3.5" fill="#7c3aed"/><path d="M89 120 Q100 127 111 120" stroke="#4c1d95" stroke-width="2.5" fill="none"/></svg>`,

    monge: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect width="200" height="200" fill="#2e1065"/><ellipse cx="100" cy="145" rx="68" ry="16" fill="none" stroke="#c084fc" stroke-width="2"/><path d="M52 152 C52 120, 74 114, 100 114 C126 114, 148 120, 148 152 Z" fill="#f3e8ff"/><circle cx="100" cy="84" r="24" fill="#faf5ff"/><circle cx="92" cy="82" r="3" fill="#9333ea"/><circle cx="108" cy="82" r="3" fill="#9333ea"/></svg>`,

    singularidade: `<svg viewBox="0 0 200 200" class="w-full h-full"><defs><radialGradient id="bgSing" cx="50%" cy="45%" r="70%"><stop offset="0%" stop-color="#fef08a"/><stop offset="35%" stop-color="#ec4899"/><stop offset="70%" stop-color="#4f46e5"/><stop offset="100%" stop-color="#020617"/></radialGradient></defs><rect width="200" height="200" fill="url(#bgSing)"/><path d="M32 200 C36 146, 68 134, 100 134 C132 134, 164 146, 168 200 Z" fill="#e0f2fe"/><path d="M74 88 C72 56, 128 56, 126 88 C127 114, 115 134, 100 134 C85 134, 73 114, 74 88 Z" fill="#f0f9ff"/><path d="M74 64 C72 40, 128 40, 126 64 C115 68, 85 68, 74 64 Z" fill="#d946ef"/><circle cx="88" cy="88" r="3.5" fill="#0284c7"/><circle cx="112" cy="88" r="3.5" fill="#0284c7"/></svg>`
  };
  return svgs[archetypeId] || svgs.chorume;
}

/* =========================================================================
   1B. COSMETIC ACCESSORIES CATALOG & AVATAR OVERLAY SYSTEM
   ========================================================================= */
const ACCESSORIES_CATALOG = [
  { id: 'oculos_thug',     name: 'Óculos Pixel Thug Life', rarity: 'Comum',    weight: 20, color: '#94a3b8', icon: '🕶️' },
  { id: 'fones_pro',       name: 'Headset Foco Absoluto',   rarity: 'Comum',    weight: 20, color: '#38bdf8', icon: '🎧' },
  { id: 'cafe_expresso',   name: 'Expresso Duplo 05h',      rarity: 'Comum',    weight: 18, color: '#d97706', icon: '☕' },
  { id: 'faixa_ninja',     name: 'Bandana da Disciplina',   rarity: 'Raro',     weight: 12, color: '#3b82f6', icon: '🥷' },
  { id: 'chapeu_mago',     name: 'Chapéu do Erudito',       rarity: 'Raro',     weight: 10, color: '#a855f7', icon: '🧙‍♂️' },
  { id: 'corrente_ouro',   name: 'Corrente $WOJAK 24k',     rarity: 'Épico',    weight: 7,  color: '#f59e0b', icon: '💰' },
  { id: 'aura_fogo',       name: 'Chama da Ofensiva',       rarity: 'Épico',    weight: 6,  color: '#f97316', icon: '🔥' },
  { id: 'coroa_chad',      name: 'Coroa do Soberano',       rarity: 'Lendário', weight: 3,  color: '#eab308', icon: '👑' },
  { id: 'olhos_laser',     name: 'Visão Laser Cripto',      rarity: 'Lendário', weight: 2.5, color: '#ef4444', icon: '⚡' },
  { id: 'aureola_cosmica', name: 'Auréola da Singularidade', rarity: 'Mítico',   weight: 1.5, color: '#ec4899', icon: '✨' }
];

function getWearableAccessorySVG(accId) {
  if (!accId) return '';
  const layers = {
    oculos_thug: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect x="68" y="84" width="28" height="14" fill="#09090b" stroke="#fff" stroke-width="1.5"/><rect x="104" y="84" width="28" height="14" fill="#09090b" stroke="#fff" stroke-width="1.5"/><rect x="96" y="87" width="8" height="4" fill="#09090b"/><rect x="73" y="87" width="5" height="3" fill="#fff"/><rect x="109" y="87" width="5" height="3" fill="#fff"/></svg>`,
    fones_pro: `<svg viewBox="0 0 200 200" class="w-full h-full"><path d="M62 90 C60 40, 140 40, 138 90" fill="none" stroke="#0284c7" stroke-width="7"/><rect x="54" y="76" width="14" height="28" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/><rect x="132" y="76" width="14" height="28" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/></svg>`,
    cafe_expresso: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect x="136" y="138" width="32" height="38" rx="5" fill="#fef3c7" stroke="#78350f" stroke-width="2.5"/><rect x="134" y="133" width="36" height="7" rx="3" fill="#78350f"/></svg>`,
    faixa_ninja: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect x="65" y="68" width="70" height="13" rx="3" fill="#1d4ed8" stroke="#0f172a" stroke-width="2"/><rect x="86" y="69" width="28" height="11" rx="2" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.5"/><path d="M135 74 L156 66 L150 78 L158 86 L135 79 Z" fill="#1d4ed8"/></svg>`,
    chapeu_mago: `<svg viewBox="0 0 200 200" class="w-full h-full"><ellipse cx="100" cy="64" rx="56" ry="12" fill="#581c87" stroke="#c084fc" stroke-width="2"/><polygon points="66,64 100,12 134,64" fill="#6b21a8" stroke="#c084fc" stroke-width="2"/><text x="100" y="50" font-size="15" text-anchor="middle" fill="#fde047">★</text></svg>`,
    corrente_ouro: `<svg viewBox="0 0 200 200" class="w-full h-full"><path d="M68 148 Q100 185 132 148" fill="none" stroke="#facc15" stroke-width="6"/><circle cx="100" cy="176" r="14" fill="#eab308" stroke="#713f12" stroke-width="2.5"/><text x="100" y="180" font-size="11" font-weight="900" text-anchor="middle" fill="#422006">$W</text></svg>`,
    aura_fogo: `<svg viewBox="0 0 200 200" class="w-full h-full"><rect x="3" y="3" width="194" height="194" rx="16" fill="none" stroke="#f97316" stroke-width="6" opacity="0.85"/></svg>`,
    coroa_chad: `<svg viewBox="0 0 200 200" class="w-full h-full"><polygon points="68,62 68,34 84,48 100,28 116,48 132,34 132,62" fill="#facc15" stroke="#713f12" stroke-width="2.5"/><circle cx="100" cy="48" r="3.5" fill="#ef4444"/><circle cx="80" cy="52" r="2.5" fill="#38bdf8"/><circle cx="120" cy="52" r="2.5" fill="#10b981"/></svg>`,
    olhos_laser: `<svg viewBox="0 0 200 200" class="w-full h-full"><circle cx="86" cy="92" r="6" fill="#ef4444"/><circle cx="114" cy="92" r="6" fill="#ef4444"/><line x1="86" y1="92" x2="0" y2="112" stroke="#ef4444" stroke-width="6" opacity="0.85"/><line x1="114" y1="92" x2="200" y2="112" stroke="#ef4444" stroke-width="6" opacity="0.85"/><line x1="86" y1="92" x2="0" y2="112" stroke="#fecaca" stroke-width="2"/><line x1="114" y1="92" x2="200" y2="112" stroke="#fecaca" stroke-width="2"/></svg>`,
    aureola_cosmica: `<svg viewBox="0 0 200 200" class="w-full h-full"><ellipse cx="100" cy="34" rx="34" ry="8" fill="none" stroke="#f472b6" stroke-width="4"/><ellipse cx="100" cy="34" rx="34" ry="8" fill="none" stroke="#fef08a" stroke-width="1.8"/></svg>`
  };
  const svgCode = layers[accId];
  if (!svgCode) return '';
  return `<div class="absolute inset-0 z-10 pointer-events-none">${svgCode}</div>`;
}

function handleAvatarImgError(imgEl, archetypeId) {
  if (!imgEl || !imgEl.parentElement) return;
  imgEl.parentElement.innerHTML = getFallbackSVG(archetypeId);
}

function getWojakSVG(archetypeId, showEquippedAccessory = false) {
  const imgSrc = ARCHETYPE_IMAGES[archetypeId];
  const overlay = showEquippedAccessory && typeof state !== 'undefined' ? getWearableAccessorySVG(state.equippedAccessory) : '';
  if (!imgSrc) {
    return `<div class="w-full h-full relative">${getFallbackSVG(archetypeId)}${overlay}</div>`;
  }
  return `
    <div class="w-full h-full relative">
      <div class="w-full h-full">
        <img src="${imgSrc}" alt="${archetypeId}" class="w-full h-full object-cover" onerror="handleAvatarImgError(this, '${archetypeId}')"/>
      </div>
      ${overlay}
    </div>
  `;
}

/* =========================================================================
   2. ENHANCED SOUND ENGINE (Web Audio API - Combos, Boss Hit, Roulette, Rain)
   ========================================================================= */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainNode = null;
    this.rainGain = null;
    this.rainActive = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.15, vol = 0.12, delay = 0) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + duration);
    } catch (e) {}
  }

  playClick() {
    this.playTone(540, 'triangle', 0.06, 0.08);
  }

  playError() {
    this.playTone(170, 'sawtooth', 0.14, 0.09, 0);
    this.playTone(130, 'sawtooth', 0.18, 0.09, 0.09);
  }

  playTaskComplete(isCrit = false, comboCount = 1) {
    const semitones = Math.min(12, Math.max(0, comboCount - 1));
    const mult = Math.pow(2, semitones / 12);

    if (isCrit) {
      this.playTone(587.33 * mult, 'triangle', 0.14, 0.15, 0);
      this.playTone(880.00 * mult, 'triangle', 0.16, 0.16, 0.07);
      this.playTone(1174.66 * mult, 'sine', 0.28, 0.18, 0.14);
    } else {
      this.playTone(523.25 * mult, 'sine', 0.12, 0.12, 0);
      this.playTone(783.99 * mult, 'triangle', 0.22, 0.14, 0.07);
    }
  }

  playBossHit() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(42, this.ctx.currentTime + 0.24);
      gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    } catch (e) {}
  }

  playRouletteSpin(durationMs = 4200) {
    if (this.muted) return;
    let elapsed = 0;
    let interval = 55;
    const step = () => {
      if (elapsed >= durationMs - 150) return;
      this.playTone(680 + Math.random() * 140, 'triangle', 0.04, 0.07);
      elapsed += interval;
      interval = Math.min(340, interval * 1.11);
      setTimeout(step, interval);
    };
    step();
  }

  playRareWin() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    chord.forEach((freq, i) => {
      this.playTone(freq, 'triangle', 0.35, 0.16, i * 0.07);
    });
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.32, 0.17, idx * 0.085);
    });
  }

  playPurchase() {
    this.playTone(987.77, 'sine', 0.1, 0.12, 0);
    this.playTone(1318.51, 'sine', 0.2, 0.14, 0.08);
  }

  toggleRain() {
    this.init();
    if (!this.ctx) return false;
    if (this.rainActive) {
      if (this.rainNode) {
        try { this.rainNode.stop(); } catch (e) {}
        this.rainNode = null;
      }
      this.rainActive = false;
      return false;
    } else {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 950;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.18;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();

      this.rainNode = noise;
      this.rainGain = gain;
      this.rainActive = true;
      return true;
    }
  }
}

const sfx = new SoundEngine();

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

const FAKE_RIVALS_BASE = [
  { id: 'r1',  name: 'Zezinho_Do_Chorume',     level: 1,   quote: '"Só mais 5 minutinhos de Reels..."' },
  { id: 'r2',  name: 'Doomer_De_XiqueXique',   level: 2,   quote: '"Segunda-feira eu começo a dieta, confia."' },
  { id: 'r3',  name: 'Lucas_Insone_03h',       level: 4,   quote: '"Ouvindo post-punk russo na chuva."' },
  { id: 'r4',  name: 'pedrinho_sem_foco',      level: 6,   quote: '"Abri o livro e dormi na página 2."' },
  { id: 'r5',  name: 'Matheus_Do_Delivery',    level: 8,   quote: '"Hoje eu não pedi lanche! Vitória!"' },
  { id: 'r6',  name: 'Nostalgico_2012',        level: 11,  quote: '"Saudades de quando não existia boleto."' },
  { id: 'r7',  name: 'Beatriz_Noturna',        level: 14,  quote: '"Organizando a vida às 2 da manhã."' },
  { id: 'r8',  name: 'Gabriel_Sem_Cafe',       level: 17,  quote: '"3 dias sem procrastinar, tô assustado."' },
  { id: 'r9',  name: 'Renan_Do_Basico',        level: 21,  quote: '"Bebendo 2L de água por dia finalmente."' },
  { id: 'r10', name: 'Camila_VitaminaD',       level: 25,  quote: '"Peguei 20 min de sol e curei minha alma."' },
  { id: 'r11', name: 'Bloomer_Do_Parque',      level: 28,  quote: '"Cuidando da minha samambaia e da minha mente."' },
  { id: 'r12', name: 'Thiago_Caminhada',       level: 32,  quote: '"10 mil passos batidos antes do almoço."' },
  { id: 'r13', name: 'Ana_Do_Cafe_Preto',      level: 35,  quote: '"Sem açúcar, sem desculpas, só entrega."' },
  { id: 'r14', name: 'CLT_Imparavel_SP',       level: 39,  quote: '"2h de condução e ainda fui treinar."' },
  { id: 'r15', name: 'Bruno_Planilha',         level: 43,  quote: '"Cada centavo anotado no Notion."' },
  { id: 'r16', name: 'Claudio_Do_Boleto',      level: 45,  quote: '"Paguei tudo no débito automático e sobrou!"' },
  { id: 'r17', name: 'Tiozao_Do_Churrasco',    level: 48,  quote: '"Energético branco gelado e paz no coração."' },
  { id: 'r18', name: 'Jubileu_Maromba',        level: 51,  quote: '"O frango com batata doce nunca falha."' },
  { id: 'r19', name: 'Larissa_Hypertrophy',    level: 55,  quote: '"Falha concêntrica ou nem saio de casa."' },
  { id: 'r20', name: 'Ramon_Shape_Natural',    level: 59,  quote: '"4 anos seguidos sem faltar um treino."' },
  { id: 'r21', name: 'Arthur_Polimata',        level: 61,  quote: '"Supino de manhã, Kant e Cálculo à noite."' },
  { id: 'r22', name: 'Mestre_Dos_Concursos',   level: 65,  quote: '"8 horas líquidas de estudo hoje. Próximo!"' },
  { id: 'r23', name: 'Sabia_De_Alexandria',    level: 68,  quote: '"52 livros lidos neste ano."' },
  { id: 'r24', name: 'Chad_O_Implacavel',      level: 71,  quote: '"Sim. Eu arrumo a cama assim que acordo."' },
  { id: 'r25', name: 'Aurelius_Mandibula',     level: 76,  quote: '"O obstáculo é o caminho."' },
  { id: 'r26', name: 'Helena_Soberana',        level: 81,  quote: '"Disciplina é liberdade absoluta."' },
  { id: 'r27', name: 'Satoshi_De_Osasco',      level: 85,  quote: '"Comprei na baixa, trabalhei na alta."' },
  { id: 'r28', name: 'Enzo_CryptoBro_Real',    level: 90,  quote: '"Meu patrimônio trabalha enquanto medito."' },
  { id: 'r29', name: 'Monge_Minimalista',      level: 95,  quote: '"Zero notificações, zero ansiedade, 100% foco."' },
  { id: 'r30', name: 'A_Lenda_Da_Escalada',    level: 102, quote: '"3 anos de streak. Atingi a Singularidade."' }
];

const SYSTEM_SHOP_ITEMS = [
  { id: 'roulette_ticket', name: 'Ticket da Roleta de Adereços', desc: 'Gire a Roleta Cosmética para ganhar acessórios vestíveis no seu Wojak (limite 2/semana).', cost: 350, icon: '🎟️', type: 'ticket' },
  { id: 'xp_potion', name: 'Poção de Dopamina Pura', desc: 'Dobra TODO o XP ganho nas próximas 1 hora (+100% XP).', cost: 120, icon: '🧪', type: 'buff' },
  { id: 'streak_shield', name: 'Escudo de Ofensiva', desc: 'Protege seu Streak automaticamente caso você esqueça 1 dia.', cost: 250, icon: '🛡️', type: 'shield' },
  { id: 'boss_bomb', name: 'Granada Anti-Procrastinação', desc: 'Causa 500 de dano instantâneo no Chefe da Semana!', cost: 180, icon: '💣', type: 'bomb' },
  { id: 'mystery_box', name: 'Caixa Misteriosa do Wojak', desc: 'Prêmio aleatório: pode vir de 50 a 600 $WOJAK Coins ou XP bônus!', cost: 150, icon: '🎁', type: 'lootbox' }
];

const ACHIEVEMENTS_LIST = [
  { id: 'first_blood', title: 'Primeiro Passo', desc: 'Conclua sua primeira missão real.', icon: '🌱', check: (s) => s.stats.tasksDone >= 1 },
  { id: 'streak_3',    title: 'Saindo do Chorume', desc: 'Alcance uma ofensiva de 3 dias seguidos.', icon: '🔥', check: (s) => s.bestStreak >= 3 },
  { id: 'streak_7',    title: 'Semana Impecável', desc: 'Mantenha 7 dias seguidos de disciplina.', icon: '⚡', check: (s) => s.bestStreak >= 7 },
  { id: 'tasks_25',    title: 'Operário Focado', desc: 'Complete 25 missões no total.', icon: '🛠️', check: (s) => s.stats.tasksDone >= 25 },
  { id: 'crit_5',      title: 'Sortudo da Dopamina', desc: 'Acerte 5 Críticos de Dopamina.', icon: '💥', check: (s) => s.stats.crits >= 5 },
  { id: 'boss_1',      title: 'Caçador de Procrastinação', desc: 'Derrote seu primeiro Chefe Semanal.', icon: '👹', check: (s) => s.stats.bosses >= 1 },
  { id: 'lvl_10',      title: 'Nostálgico de Madrugada', desc: 'Alcance o Nível 10 na Escalada.', icon: '🌧️', check: (s) => s.level >= 10 },
  { id: 'lvl_50',      title: 'Elite da Academia', desc: 'Alcance o Nível 50 na Escalada.', icon: '💪', check: (s) => s.level >= 50 },
  { id: 'lvl_70',      title: 'Soberano da Mandíbula', desc: 'Alcance o lendário Nível 70.', icon: '🗿', check: (s) => s.level >= 70 }
];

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
  unlockedAccessories: [],
  equippedAccessory: null,
  streak: 1,
  bestStreak: 1,
  shields: 0,
  lastActiveDate: getTodayDateStr(),
  lastTimestampSeen: Date.now(),
  completedTodayCount: 0,
  dailyXpEarned: 0,
  doubleXpUntil: 0,
  soundMuted: false,
  honorScore: 100,
  isSandboxFlagged: false,
  auditLog: [],
  friends: [],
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
let currentLeagueFilter = 'todos';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    return {
      ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
      ...parsed,
      attributes: { ...DEFAULT_STATE.attributes, ...(parsed.attributes || {}) },
      boss: { ...DEFAULT_STATE.boss, ...(parsed.boss || {}) },
      stats: { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) }
    };
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

/* =========================================================================
   4B. ANTI-CHEAT & INTEGRITY ENGINE
   ========================================================================= */
let lastTaskActionTime = 0;

function recordAuditEvent(msg, penalty = 0) {
  const stamp = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  state.auditLog = state.auditLog || [];
  state.auditLog.unshift(`[${stamp}] ${msg}`);
  if (state.auditLog.length > 25) state.auditLog.pop();
  if (penalty > 0) {
    state.honorScore = Math.max(0, (state.honorScore ?? 100) - penalty);
  }
}

function computeIntegrityHash(payloadStr) {
  const salt = 'WJK_ESCALADA_ANTI_CHEAT_2026_#991';
  const str = salt + '|' + payloadStr;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= (ch + i);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).toUpperCase();
}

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

function checkDailyRollover() {
  const now = Date.now();
  if (state.lastTimestampSeen && now + 60000 < state.lastTimestampSeen) {
    recordAuditEvent('⚠️ Retrocesso no relógio do sistema detectado!', 15);
    showToast('🛡️ Anti-Burla: Alteração retroativa de horário detectada (-15% Honra).', 'error');
  }
  state.lastTimestampSeen = now;

  const today = getTodayDateStr();
  if (state.lastActiveDate !== today) {
    const lastDate = new Date(state.lastActiveDate + 'T00:00:00');
    const currDate = new Date(today + 'T00:00:00');
    const diffDays = Math.round((currDate - lastDate) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      recordAuditEvent('⚠️ Data do sistema inconsistente detectada.', 15);
      saveState();
      return;
    }

    if (state.stake && state.stake.date === state.lastActiveDate && !state.stake.resolved) {
      if (state.completedTodayCount >= state.stake.targetTasks) {
        const payout = state.stake.amount * 2;
        state.coins += payout;
        showToast(`🤝 Contrato cumprido ontem! Você recebeu +${payout} $WOJAK Coins!`, 'success');
      } else {
        showToast(`💸 Você falhou no Contrato de Disciplina de ontem e perdeu ${state.stake.amount} Coins.`, 'error');
      }
      state.stake = null;
    }

    if (diffDays === 1) {
      if (state.completedTodayCount > 0) {
        state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      } else if (state.shields > 0) {
        state.shields -= 1;
        showToast('🛡️ Escudo de Ofensiva ativado! Seu streak foi salvo.', 'info');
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

/* =========================================================================
   5. CORE GAMIFICATION LOGIC
   ========================================================================= */
function triggerScreenShake() {
  document.body.classList.remove('shake-active');
  void document.body.offsetWidth;
  document.body.classList.add('shake-active');
  setTimeout(() => document.body.classList.remove('shake-active'), 450);
}

function getStreakBonusMultiplier() {
  const bonusPercent = Math.min(state.streak * 10, 100);
  return 1 + bonusPercent / 100;
}

function isDoubleXpActive() {
  return state.doubleXpUntil > Date.now();
}

function grantProgress({ baseXp, baseCoins, category = null, bossDamage = 0, eventX = null, eventY = null, isPomodoro = false }) {
  const talents = getPassiveTalents();
  const critChance = 0.22 + (talents.critChanceBonusPct / 100);
  const isCrit = Math.random() < critChance;
  const critMult = isCrit ? 2 : 1;
  const streakMult = getStreakBonusMultiplier();
  const potionMult = isDoubleXpActive() ? 2 : 1;
  const pomoMult = isPomodoro ? (1 + talents.pomodoroXpBonusPct / 100) : 1;
  const coinTalentMult = 1 + (talents.coinsBonusPct / 100);

  const dailyCap = getDailyXpCap();
  const isFatigued = (state.dailyXpEarned || 0) >= dailyCap;
  const fatigueMult = isFatigued ? 0.25 : 1;

  const finalXp = Math.max(1, Math.round(baseXp * streakMult * potionMult * pomoMult * critMult * fatigueMult));
  const finalCoins = Math.max(1, Math.round(baseCoins * critMult * coinTalentMult * fatigueMult));

  state.xp += finalXp;
  state.totalXp += finalXp;
  state.dailyXpEarned = (state.dailyXpEarned || 0) + finalXp;
  state.coins += finalCoins;

  if (isFatigued) {
    showToast('🛡️ Limite diário de foco atingido: rendimento reduzido (25%) até amanhã.', 'info');
  }

  if (isCrit) {
    state.stats.crits += 1;
    launchConfetti(40);
  }

  if (category && state.attributes[category] !== undefined) {
    state.attributes[category] += finalXp;
  }

  spawnFloatingText(
    `+${finalXp} XP  +${finalCoins} 🪙${isCrit ? ' ⚡CRÍTICO!' : ''}`,
    eventX,
    eventY,
    isCrit ? '#f472b6' : '#38bdf8'
  );

  if (bossDamage > 0) {
    const shapeMult = 1 + (talents.bossDmgBonusPct / 100);
    const finalDmg = Math.round(bossDamage * critMult * shapeMult);
    state.boss.hp = Math.max(0, state.boss.hp - finalDmg);
    sfx.playBossHit();
    if (state.boss.hp === 0) {
      defeatWeeklyBoss();
    }
  }

  let leveledUp = false;
  let needed = getXPRequiredForLevel(state.level);
  while (state.xp >= needed) {
    state.xp -= needed;
    state.level += 1;
    leveledUp = true;
    needed = getXPRequiredForLevel(state.level);
  }

  if (leveledUp) {
    const levelBonusCoins = state.level * 25;
    state.coins += levelBonusCoins;
    if (state.level % 3 === 0) {
      state.tickets = (state.tickets || 0) + 1;
      showToast(`🎟️ Marco de Nível ${state.level}! Você ganhou +1 Ticket da Roleta!`, 'success');
    }
    sfx.playLevelUp();
    triggerScreenShake();
    launchConfetti(state.level >= 70 ? 140 : 90);
    openLevelUpModal(state.level, levelBonusCoins);
  } else {
    sfx.playTaskComplete(isCrit, state.completedTodayCount || 1);
  }

  saveState();
  renderAll();
}

function defeatWeeklyBoss() {
  state.stats.bosses += 1;
  const rewardCoins = 350 + state.boss.tier * 50;
  state.coins += rewardCoins;
  triggerScreenShake();
  showToast(`👹 CHEFE DERROTADO! Você ganhou +${rewardCoins} $WOJAK Coins!`, 'success');
  launchConfetti(85);

  const bosses = [
    { name: 'A Hipergamia Implacável', emoji: '💅' },
    { name: 'O Boleto Gigante Acumulado', emoji: '🧾' },
    { name: 'O Algoritmo do Scroll Infinito', emoji: '📱' },
    { name: 'A Preguiça de Segunda-Feira', emoji: '🛌' },
    { name: 'O Monstro da Dopamina Barata', emoji: '🍟' },
    { name: 'O Procrastinador Supremo', emoji: '🦥' }
  ];
  const nextBoss = bosses[state.boss.tier % bosses.length];
  state.boss.tier += 1;
  state.boss.name = nextBoss.name;
  state.boss.emoji = nextBoss.emoji;
  state.boss.maxHp = Math.round(1000 * Math.pow(1.25, state.boss.tier - 1));
  state.boss.hp = state.boss.maxHp;
}

function getFullLeaderboard() {
  const daySeed = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const rivals = FAKE_RIVALS_BASE.map((r, idx) => {
    const simulatedBonus = ((daySeed + idx * 7) % 5) * 45;
    const baseTotalXp = getTotalXPAtLevelStart(r.level) + Math.floor(getXPRequiredForLevel(r.level) * 0.45) + simulatedBonus;
    return {
      ...r,
      isUser: false,
      totalXp: baseTotalXp,
      archetype: getArchetypeForLevel(r.level)
    };
  });

  const friendEntries = (state.friends || []).map(fr => ({
    id: fr.id,
    name: fr.name,
    level: fr.level,
    quote: fr.quote || '"Disputando a Grande Escalada!"',
    isUser: false,
    isFriend: true,
    honorScore: fr.honorScore ?? 100,
    isSandboxFlagged: !!fr.isSandboxFlagged,
    totalXp: fr.totalXp,
    archetype: getArchetypeForLevel(fr.level)
  }));

  const userEntry = {
    id: 'user',
    name: state.username,
    level: state.level,
    quote: 'Subindo na Grande Escalada todos os dias!',
    isUser: true,
    isFriend: false,
    isVip: !!state.isVip,
    honorScore: state.honorScore ?? 100,
    isSandboxFlagged: !!state.isSandboxFlagged,
    totalXp: state.totalXp,
    archetype: getArchetypeForLevel(state.level)
  };

  const combined = [...rivals, ...friendEntries, userEntry].sort((a, b) => b.totalXp - a.totalXp);
  return combined.map((item, idx) => ({ ...item, rank: idx + 1 }));
}

/* =========================================================================
   6. TASK MANAGEMENT ACTIONS
   ========================================================================= */
function handleAddTask(e) {
  e.preventDefault();
  const titleEl = document.getElementById('task-title-input');
  const catEl = document.getElementById('task-category-input');
  const diffEl = document.getElementById('task-difficulty-input');
  const typeEl = document.getElementById('task-type-input');
  const subEl = document.getElementById('task-subtasks-input');

  const title = titleEl.value.trim();
  if (!title) return;

  const duplicate = state.tasks.some(t => !t.completed && t.title.toLowerCase() === title.toLowerCase());
  if (duplicate) {
    sfx.playError();
    showToast('🛡️ Anti-Burla: Já existe uma missão ativa com esse mesmo nome!', 'error');
    return;
  }

  const rawSubs = (subEl?.value || '').split(',').map(s => s.trim()).filter(Boolean);
  const subtasks = rawSubs.slice(0, 6).map(text => ({ text, done: false }));

  state.tasks.unshift({
    id: 'task_' + Date.now(),
    title,
    category: catEl.value,
    difficulty: diffEl.value,
    type: typeEl.value,
    completed: false,
    createdAt: Date.now(),
    subtasks
  });

  titleEl.value = '';
  if (subEl) subEl.value = '';
  sfx.playClick();
  saveState();
  renderTasks();
  const minWait = (diffEl.value === 'dificil' || diffEl.value === 'epica') ? 60 : 30;
  showToast(`⚔️ Missão criada! Maturação anti-burla: ${minWait}s para concluir.`, 'info');
}

function toggleSubtask(taskId, subIdx) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task || !task.subtasks || !task.subtasks[subIdx] || task.completed) return;
  const st = task.subtasks[subIdx];
  st.done = !st.done;
  sfx.playClick();
  if (st.done) {
    grantProgress({ baseXp: 10, baseCoins: 5, category: task.category, bossDamage: 20 });
  }
  saveState();
  renderTasks();
}

function toggleTaskComplete(taskId, event) {
  const task = state.tasks.find(t => t.id === taskId);
  if (!task) return;

  if (task.completed) {
    showToast('🛡️ Esta missão já foi concluída e recompensada hoje.', 'info');
    return;
  }

  const now = Date.now();
  if (now - lastTaskActionTime < 3000) {
    sfx.playError();
    recordAuditEvent('⚠️ Tentativa de conclusão em rajada (anti-spam).', 2);
    saveState();
    renderHeaderAndCharacter();
    showToast('🛡️ Calma! Aguarde alguns segundos entre uma missão e outra.', 'error');
    return;
  }

  const createdAt = task.createdAt || (now - 120000);
  const minSeconds = (task.difficulty === 'dificil' || task.difficulty === 'epica') ? 60 : 30;
  const elapsedSec = Math.floor((now - createdAt) / 1000);
  if (elapsedSec < minSeconds) {
    sfx.playError();
    const remaining = minSeconds - elapsedSec;
    showToast(`🛡️ Anti-Burla: Execute a tarefa na vida real! Libera em ${remaining}s.`, 'error');
    return;
  }

  if (task.subtasks && task.subtasks.length > 0 && task.subtasks.some(st => !st.done)) {
    sfx.playError();
    showToast('📋 Conclua todas as subtarefas desta missão antes de finalizá-la!', 'info');
    return;
  }

  lastTaskActionTime = now;
  task.completed = true;
  state.stats.tasksDone += 1;
  state.completedTodayCount += 1;

  const today = getTodayDateStr();
  state.activityLog[today] = (state.activityLog[today] || 0) + 1;

  const diff = DIFFICULTY_CONFIG[task.difficulty] || DIFFICULTY_CONFIG.media;
  const rect = event?.currentTarget?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top : window.innerHeight / 2;

  const prevBoard = getFullLeaderboard();
  const prevRank = prevBoard.find(p => p.isUser)?.rank || 99;

  grantProgress({
    baseXp: diff.xp,
    baseCoins: diff.coins,
    category: task.category,
    bossDamage: diff.dmg,
    eventX: x,
    eventY: y
  });

  if (state.stake && state.stake.date === today && !state.stake.resolved && state.completedTodayCount >= state.stake.targetTasks) {
    state.stake.resolved = true;
    const payout = state.stake.amount * 2;
    state.coins += payout;
    launchConfetti(60);
    showToast(`🤝 CONTRATO CUMPRIDO! Você dobrou sua aposta e ganhou +${payout} $WOJAK Coins!`, 'success');
    saveState();
    renderHeaderAndCharacter();
  }

  const newBoard = getFullLeaderboard();
  const newRank = newBoard.find(p => p.isUser)?.rank || 99;
  if (newRank < prevRank) {
    const overtaken = prevBoard.find(p => p.rank === newRank);
    if (overtaken && !overtaken.isUser) {
      showToast(`🔥 ULTRAPASSAGEM! Você passou "${overtaken.name}" e assumiu o #${newRank} lugar!`, 'success');
    }
  }
}

function deleteTask(taskId) {
  state.tasks = state.tasks.filter(t => t.id !== taskId);
  sfx.playClick();
  saveState();
  renderTasks();
}

function setTaskFilter(filter) {
  currentTaskFilter = filter;
  sfx.playClick();
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.dataset.filter === filter) {
      btn.className = 'filter-btn px-3 py-1.5 rounded-xl text-xs font-bold transition bg-indigo-600 text-white shrink-0';
    } else {
      btn.className = 'filter-btn px-3 py-1.5 rounded-xl text-xs font-bold transition bg-slate-800/80 text-slate-300 hover:bg-slate-700 shrink-0';
    }
  });
  renderTasks();
}

/* =========================================================================
   7. SHOP & CUSTOM REWARDS ACTIONS
   ========================================================================= */
function buySystemItem(itemId) {
  const item = SYSTEM_SHOP_ITEMS.find(i => i.id === itemId);
  if (!item) return;

  if (state.coins < item.cost) {
    sfx.playError();
    showToast('❌ $WOJAK Coins insuficientes! Conclua mais missões.', 'error');
    return;
  }

  state.coins -= item.cost;
  sfx.playPurchase();

  if (item.type === 'ticket') {
    const weekKey = getWeekKeyStr();
    if (state.ticketBuyWeek !== weekKey) {
      state.ticketBuyWeek = weekKey;
      state.ticketBoughtThisWeek = 0;
    }
    if ((state.ticketBoughtThisWeek || 0) >= 2) {
      state.coins += item.cost;
      showToast('🎟️ Limite semanal de 2 Tickets por moedas atingido! Use o botão Vídeo Grátis na aba Roleta.', 'info');
      saveState();
      renderAll();
      return;
    }
    state.ticketBoughtThisWeek = (state.ticketBoughtThisWeek || 0) + 1;
    state.tickets = (state.tickets || 0) + 1;
    showToast(`🎟️ +1 Ticket adquirido (${state.ticketBoughtThisWeek}/2 nesta semana)!`, 'success');
  } else if (item.type === 'buff') {
    state.doubleXpUntil = Math.max(Date.now(), state.doubleXpUntil) + 60 * 60 * 1000;
    showToast('🧪 Poção ativada! Dobro de XP por 1 hora!', 'success');
  } else if (item.type === 'shield') {
    state.shields += 1;
    showToast(`🛡️ Escudo adquirido! Você agora possui ${state.shields} escudo(s).`, 'success');
  } else if (item.type === 'bomb') {
    state.boss.hp = Math.max(0, state.boss.hp - 500);
    sfx.playBossHit();
    showToast('💣 BOOM! 500 de dano direto no Chefe da Semana!', 'success');
    if (state.boss.hp === 0) defeatWeeklyBoss();
  } else if (item.type === 'lootbox') {
    const roll = Math.random();
    if (roll < 0.25) {
      state.coins += 450;
      launchConfetti(45);
      showToast('🎉 JACKPOT! Você tirou +450 $WOJAK Coins na Caixa Misteriosa!', 'success');
    } else if (roll < 0.65) {
      grantProgress({ baseXp: 220, baseCoins: 50 });
      showToast('⚡ Bônus Cósmico! Você ganhou +220 XP direto!', 'success');
    } else {
      state.coins += 180;
      showToast('🪙 Você recuperou +180 $WOJAK Coins!', 'info');
    }
  }

  saveState();
  renderAll();
}

function handleAddCustomReward(e) {
  e.preventDefault();
  const titleInput = document.getElementById('reward-title-input');
  const costInput = document.getElementById('reward-cost-input');
  const title = titleInput.value.trim();
  const cost = parseInt(costInput.value, 10);

  if (!title || isNaN(cost) || cost < 1) return;

  state.customRewards.unshift({ id: 'cr_' + Date.now(), title, cost });
  titleInput.value = '';
  sfx.playClick();
  saveState();
  renderShop();
  showToast('🎁 Recompensa pessoal adicionada à loja!', 'info');
}

function redeemCustomReward(rewardId) {
  const reward = state.customRewards.find(r => r.id === rewardId);
  if (!reward) return;

  if (state.coins < reward.cost) {
    sfx.playError();
    showToast('❌ Você ainda não acumulou $WOJAK Coins suficientes para este prêmio.', 'error');
    return;
  }

  state.coins -= reward.cost;
  sfx.playPurchase();
  launchConfetti(40);
  saveState();
  renderAll();
  showToast(`🎉 Resgatado: "${reward.title}"! Aproveite sem culpa, você mereceu!`, 'success');
}

function deleteCustomReward(rewardId) {
  state.customRewards = state.customRewards.filter(r => r.id !== rewardId);
  saveState();
  renderShop();
}

/* =========================================================================
   8. INTEGRATED POMODORO FOCUS TIMER + RAIN AMBIENT
   ========================================================================= */
let pomodoroSeconds = 25 * 60;
let pomodoroInterval = null;

function toggleRainAmbient() {
  const active = sfx.toggleRain();
  const btn = document.getElementById('rain-ambient-btn');
  if (btn) {
    btn.className = active
      ? 'p-2 rounded-xl bg-cyan-500/25 border border-cyan-400 text-cyan-200 text-xs transition animate-pulse'
      : 'p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs transition';
  }
  showToast(active ? '🌧️ Som de chuva ambiente ativado.' : '🔇 Som de chuva silenciado.', 'info');
}

function switchHubPanel(panelId) {
  sfx.playClick();
  document.querySelectorAll('.hub-panel').forEach(p => p.classList.add('hidden'));
  const target = document.getElementById(`hub-panel-${panelId}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.hub-tab-btn').forEach(btn => {
    if (btn.dataset.hub === panelId) {
      btn.className = 'hub-tab-btn py-2 px-1.5 rounded-xl text-[11px] font-extrabold bg-indigo-600 text-white transition flex items-center justify-center gap-1';
    } else {
      btn.className = 'hub-tab-btn py-2 px-1.5 rounded-xl text-[11px] font-extrabold text-slate-400 hover:text-white transition flex items-center justify-center gap-1';
    }
  });
}

function updatePomodoroDisplay() {
  const mins = String(Math.floor(pomodoroSeconds / 60)).padStart(2, '0');
  const secs = String(pomodoroSeconds % 60).padStart(2, '0');
  const formatted = `${mins}:${secs}`;
  const disp = document.getElementById('pomodoro-display');
  if (disp) disp.textContent = formatted;

  const floatPill = document.getElementById('floating-pomo-pill');
  const floatTime = document.getElementById('floating-pomo-time');
  if (floatPill && floatTime) {
    if (pomodoroInterval || pomodoroSeconds < 25 * 60) {
      floatPill.classList.remove('hidden');
      floatPill.classList.add('flex');
      floatTime.textContent = formatted;
    } else {
      floatPill.classList.add('hidden');
      floatPill.classList.remove('flex');
    }
  }
}

function togglePomodoro() {
  const btn = document.getElementById('pomodoro-start-btn');
  const status = document.getElementById('pomodoro-status');
  sfx.playClick();

  if (pomodoroInterval) {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
    btn.textContent = '▶ Retomar';
    status.textContent = 'Sessão pausada. Volte ao foco quando estiver pronto.';
    updatePomodoroDisplay();
  } else {
    btn.textContent = '⏸ Pausar';
    status.textContent = '🔥 Modo Foco ativo! Não abra redes sociais...';
    updatePomodoroDisplay();
    pomodoroInterval = setInterval(() => {
      pomodoroSeconds -= 1;
      updatePomodoroDisplay();
      if (pomodoroSeconds <= 0) {
        clearInterval(pomodoroInterval);
        pomodoroInterval = null;
        pomodoroSeconds = 25 * 60;
        updatePomodoroDisplay();
        btn.textContent = '▶ Focar';
        status.textContent = '✅ Ciclo concluído! +120 XP e +60 $WOJAK creditados!';
        grantProgress({ baseXp: 120, baseCoins: 60, category: 'intelecto', bossDamage: 200, isPomodoro: true });
        showToast('⏱️ Sessão Pomodoro de 25min concluída! +120 XP!', 'success');
      }
    }, 1000);
  }
}

function resetPomodoro() {
  if (pomodoroInterval) {
    clearInterval(pomodoroInterval);
    pomodoroInterval = null;
  }
  pomodoroSeconds = 25 * 60;
  updatePomodoroDisplay();
  document.getElementById('pomodoro-start-btn').textContent = '▶ Focar';
  document.getElementById('pomodoro-status').textContent = 'Timer resetado. Pronto para um novo ciclo.';
  sfx.playClick();
}

/* =========================================================================
   9. RENDERING FUNCTIONS (UI SYNC + HIGH-LEVEL FX + TWEMOJI)
   ========================================================================= */
function applySavedTheme() {
  document.body.classList.remove('theme-gold', 'theme-matrix', 'theme-cyberpunk');
  if (state.isVip && state.activeTheme && state.activeTheme !== 'default') {
    document.body.classList.add(`theme-${state.activeTheme}`);
  }
}

function renderAll() {
  applySavedTheme();
  renderHeaderAndCharacter();
  renderTasks();
  renderEscaladaGallery();
  renderRanking();
  renderShop();
  renderRoulette();
  renderProfileAndGithubHeatmap();
  parseAllEmojis(document.body);
}

function renderHeaderAndCharacter() {
  const arch = getArchetypeForLevel(state.level);
  const neededXp = getXPRequiredForLevel(state.level);
  const pct = Math.min(100, Math.round((state.xp / neededXp) * 100));

  document.getElementById('header-mini-avatar').innerHTML = getWojakSVG(arch.id);
  document.getElementById('header-rank-subtitle').textContent = `Nível ${state.level} • ${arch.name}`;
  document.getElementById('header-streak').textContent = state.streak;
  document.getElementById('header-coins').textContent = state.coins.toLocaleString('pt-BR');
  const tHeader = document.getElementById('header-tickets');
  if (tHeader) tHeader.textContent = (state.tickets || 0);

  const vipHeader = document.getElementById('header-vip-badge');
  if (vipHeader) {
    if (state.isVip) {
      vipHeader.classList.remove('hidden');
      vipHeader.classList.add('inline-flex');
    } else {
      vipHeader.classList.add('hidden');
    }
  }

  const nextMs = getNextMilestone(state.level);
  const msEl = document.getElementById('next-milestone-label');
  if (msEl) msEl.textContent = `Nv. ${nextMs.lvl} • ${nextMs.title}`;
  document.getElementById('sound-toggle-btn').textContent = sfx.muted ? '🔇' : '🔊';

  const alertBanner = document.getElementById('daily-alert-banner');
  if (state.completedTodayCount === 0) {
    alertBanner.classList.remove('hidden');
    document.getElementById('alert-streak-days').textContent = state.streak;
  } else {
    alertBanner.classList.add('hidden');
  }

  // High-level Card Prestige Visuals (Lv 50+ sheen, Lv 70+ gold ring & stars, Lv 100+ cosmic ring)
  const card = document.getElementById('character-card');
  const eliteClass = state.level >= 50 ? 'tier-elite-fx' : '';
  card.className = `glass-card rounded-3xl p-5 border-2 transition-all duration-500 relative overflow-hidden ${arch.auraClass} ${eliteClass}`;

  const starsOverlay = document.getElementById('char-cosmic-stars');
  const tierCrown = document.getElementById('char-tier-crown');
  const ringWrapper = document.getElementById('avatar-ring-wrapper');

  if (starsOverlay) {
    if (state.level >= 70) starsOverlay.classList.remove('hidden');
    else starsOverlay.classList.add('hidden');
  }

  if (tierCrown) {
    if (state.level >= 70) {
      tierCrown.classList.remove('hidden');
      tierCrown.textContent = state.level >= 100 ? '🌌' : '👑';
    } else {
      tierCrown.classList.add('hidden');
    }
  }

  if (ringWrapper) {
    ringWrapper.className = 'relative p-0.5 rounded-2xl shrink-0';
    if (state.level >= 100) ringWrapper.classList.add('tier-cosmic-ring');
    else if (state.level >= 70) ringWrapper.classList.add('tier-legend-ring');
  }

  document.getElementById('char-league-badge').textContent = arch.league;
  document.getElementById('char-username-display').textContent = state.username;
  document.getElementById('main-wojak-avatar').innerHTML = getWojakSVG(arch.id, true);
  document.getElementById('char-level-num').textContent = state.level;

  const prestigeEl = document.getElementById('prestige-badge');
  if (state.level > 100) {
    prestigeEl.classList.remove('hidden');
    prestigeEl.textContent = `Ascensão Cósmica +${state.level - 100}`;
  } else {
    prestigeEl.classList.add('hidden');
  }

  const titleEl = document.getElementById('char-archetype-title');
  titleEl.textContent = arch.name;
  titleEl.classList.remove('text-cosmic', 'text-gold-legend');
  if (state.level >= 100) {
    titleEl.classList.add('text-cosmic');
  } else if (state.level >= 70) {
    titleEl.classList.add('text-gold-legend');
  }

  document.getElementById('char-archetype-quote').textContent = arch.quote;
  document.getElementById('xp-current-text').textContent = state.xp.toLocaleString('pt-BR');
  document.getElementById('xp-needed-text').textContent = neededXp.toLocaleString('pt-BR');
  document.getElementById('xp-progress-bar').style.width = `${pct}%`;

  const bonusPct = Math.min(state.streak * 10, 100);
  document.getElementById('streak-bonus-label').textContent = `+${bonusPct}% XP${isDoubleXpActive() ? ' (2x POÇÃO!)' : ''}`;
  document.getElementById('total-xp-label').textContent = `${state.totalXp.toLocaleString('pt-BR')} XP`;

  const honorPill = document.getElementById('honor-badge-pill');
  const honorText = document.getElementById('header-honor-score');
  if (honorPill && honorText) {
    const score = state.honorScore ?? 100;
    if (state.isSandboxFlagged) {
      honorText.textContent = 'Sandbox';
      honorPill.className = 'hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-extrabold cursor-pointer transition';
    } else {
      honorText.textContent = `${score}%`;
      honorPill.className = score >= 80
        ? 'hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-extrabold cursor-pointer transition'
        : 'hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-extrabold cursor-pointer transition';
    }
  }

  const dailyCap = getDailyXpCap();
  const dEarned = state.dailyXpEarned || 0;
  const capEl = document.getElementById('daily-xp-earned-text');
  const capBar = document.getElementById('daily-xp-cap-bar');
  if (capEl && capBar) {
    capEl.textContent = dEarned.toLocaleString('pt-BR');
    document.getElementById('daily-xp-cap-text').textContent = dailyCap.toLocaleString('pt-BR');
    const capPct = Math.min(100, Math.round((dEarned / dailyCap) * 100));
    capBar.style.width = `${capPct}%`;
    if (dEarned >= dailyCap) {
      capBar.className = 'h-full bg-amber-500 rounded-full transition-all duration-500';
      document.getElementById('daily-xp-cap-note').textContent = '⚠️ Teto diário atingido: modo fadiga ativo (25% XP) até amanhã.';
    } else {
      capBar.className = 'h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500';
      document.getElementById('daily-xp-cap-note').textContent = 'Proteção anti-farm ativa: rendimento 100% integral dentro do limite saudável.';
    }
  }

  renderStakeWidget();

  const talents = getPassiveTalents();
  const talentMap = {
    shape: `+${talents.bossDmgBonusPct}% Dano Chefe`,
    intelecto: `+${talents.pomodoroXpBonusPct}% XP Foco`,
    grind: `+${talents.coinsBonusPct}% Coins`,
    aura: `+${talents.critChanceBonusPct.toFixed(1)}% Crítico`
  };
  ['shape', 'intelecto', 'grind', 'aura'].forEach(attr => {
    const rawXp = state.attributes[attr] || 0;
    const attrLvl = Math.floor(Math.sqrt(rawXp / 80)) + 1;
    const currBase = Math.pow(attrLvl - 1, 2) * 80;
    const nextBase = Math.pow(attrLvl, 2) * 80;
    const attrPct = Math.min(100, Math.max(8, Math.round(((rawXp - currBase) / (nextBase - currBase)) * 100)));
    document.getElementById(`attr-${attr}-lvl`).textContent = `Nv. ${attrLvl} (${talentMap[attr]})`;
    document.getElementById(`attr-${attr}-bar`).style.width = `${attrPct}%`;
  });

  document.getElementById('boss-emoji').textContent = state.boss.emoji;
  document.getElementById('boss-name').textContent = state.boss.name;
  document.getElementById('boss-hp-current').textContent = state.boss.hp.toLocaleString('pt-BR');
  document.getElementById('boss-hp-max').textContent = state.boss.maxHp.toLocaleString('pt-BR');
  const bossPct = Math.round((state.boss.hp / state.boss.maxHp) * 100);
  document.getElementById('boss-hp-bar').style.width = `${bossPct}%`;

  const board = getFullLeaderboard();
  const userIdx = board.findIndex(p => p.isUser);
  const userObj = board[userIdx];
  document.getElementById('user-rank-pos').textContent = userObj.rank;

  if (userIdx > 0) {
    const nextRival = board[userIdx - 1];
    const xpDiff = Math.max(1, nextRival.totalXp - state.totalXp + 1);
    document.getElementById('next-rival-avatar').innerHTML = getWojakSVG(nextRival.archetype.id);
    document.getElementById('next-rival-name').textContent = nextRival.name;
    document.getElementById('next-rival-lvl').textContent = `Nv. ${nextRival.level}`;
    document.getElementById('next-rival-quote').textContent = nextRival.quote;
    document.getElementById('next-rival-xp-diff').textContent = `${xpDiff.toLocaleString('pt-BR')} XP`;
    document.getElementById('next-rival-target-pos').textContent = nextRival.rank;
  } else {
    document.getElementById('next-rival-avatar').innerHTML = getWojakSVG('singularidade');
    document.getElementById('next-rival-name').textContent = 'TOP #1 MUNDIAL ALCANÇADO!';
    document.getElementById('next-rival-lvl').textContent = `Nv. ${state.level}`;
    document.getElementById('next-rival-quote').textContent = '"Você superou todos os rivais da Grande Escalada!"';
    document.getElementById('next-rival-xp-diff').textContent = '0 XP';
    document.getElementById('next-rival-target-pos').textContent = '1';
  }
}

function renderTasks() {
  const container = document.getElementById('tasks-list-container');
  const doneCount = state.tasks.filter(t => t.completed).length;
  document.getElementById('tasks-counter-badge').textContent = `${doneCount}/${state.tasks.length}`;

  let filtered = state.tasks;
  if (currentTaskFilter === 'pendentes') {
    filtered = state.tasks.filter(t => !t.completed);
  } else if (['shape', 'intelecto', 'grind', 'aura'].includes(currentTaskFilter)) {
    filtered = state.tasks.filter(t => t.category === currentTaskFilter);
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="text-center py-10 px-4 border border-dashed border-slate-800 rounded-2xl">
        <p class="text-2xl mb-2">🧘‍♂️</p>
        <p class="text-sm font-bold text-slate-300">Nenhuma missão neste filtro.</p>
        <p class="text-xs text-slate-500 mt-1">Adicione novos afazeres acima para continuar farmando XP!</p>
      </div>
    `;
    parseAllEmojis(container);
    return;
  }

  container.innerHTML = filtered.map(task => {
    const cat = CATEGORY_CONFIG[task.category] || CATEGORY_CONFIG.aura;
    const diff = DIFFICULTY_CONFIG[task.difficulty] || DIFFICULTY_CONFIG.media;

    return `
      <div class="group flex items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
        task.completed
          ? 'bg-slate-950/40 border-slate-800/50 opacity-60'
          : 'bg-slate-900/75 hover:bg-slate-900 border-slate-800 hover:border-indigo-500/40'
      }">
        <div class="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
          <button
            onclick="toggleTaskComplete('${task.id}', event)"
            class="w-7 h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition mt-0.5 sm:mt-0 ${
              task.completed
                ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-black'
                : 'border-slate-600 hover:border-indigo-400 bg-slate-950 text-transparent'
            }"
          >✓</button>

          <div class="min-w-0 flex-1">
            <p class="text-sm font-bold leading-snug ${task.completed ? 'line-through text-slate-500' : 'text-slate-100'}">
              ${escapeHTML(task.title)}
            </p>
            <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold border ${cat.bg} ${cat.color}">
                ${cat.icon} ${cat.label}
              </span>
              <span class="px-2 py-0.5 rounded-md text-[10px] font-bold border ${diff.badge}">
                +${diff.xp} XP • +${diff.coins} 🪙
              </span>
              <span class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800/90 text-slate-400">
                ${task.type === 'diaria' ? '🔄 Diária' : '🎯 Única'}
              </span>
            </div>
            ${
              task.subtasks && task.subtasks.length > 0
                ? `<div class="mt-2.5 pl-2 border-l-2 border-indigo-500/40 space-y-1">
                    ${task.subtasks.map((st, sIdx) => `
                      <label onclick="toggleSubtask('${task.id}', ${sIdx})" class="flex items-center gap-2 text-xs cursor-pointer select-none ${
                        st.done ? 'line-through text-slate-500' : 'text-slate-300 hover:text-white'
                      }">
                        <span class="w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                          st.done ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-600 bg-slate-950'
                        }">${st.done ? '✓' : ''}</span>
                        <span>${escapeHTML(st.text)}</span>
                      </label>`).join('')}
                  </div>`
                : ''
            }
          </div>
        </div>

        <button onclick="deleteTask('${task.id}')" title="Excluir missão" class="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition opacity-70 sm:opacity-0 group-hover:opacity-100 shrink-0">
          🗑️
        </button>
      </div>
    `;
  }).join('');
  parseAllEmojis(container);
}

function renderEscaladaGallery() {
  const grid = document.getElementById('archetypes-grid');
  grid.innerHTML = ARCHETYPES.map(arch => {
    const unlocked = state.level >= arch.minLevel;
    const isCurrent = state.level >= arch.minLevel && state.level <= arch.maxLevel;
    const eliteFx = arch.minLevel >= 50 && unlocked ? 'tier-elite-fx' : '';

    return `
      <div class="glass-card rounded-3xl p-4 border-2 transition-all flex flex-col justify-between relative overflow-hidden ${eliteFx} ${
        isCurrent
          ? `${arch.auraClass} scale-[1.02]`
          : unlocked
          ? 'border-slate-700/80'
          : 'border-slate-800/60 opacity-75'
      }">
        <div>
          <div class="flex items-center justify-between mb-2.5">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
              isCurrent
                ? 'bg-indigo-500 text-white'
                : unlocked
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-slate-800 text-slate-400'
            }">
              Nível ${arch.minLevel}${arch.minLevel === 100 ? '+' : ''}
            </span>
            <span class="text-xs font-bold ${isCurrent ? 'text-amber-300' : unlocked ? 'text-emerald-400' : 'text-slate-500'}">
              ${isCurrent ? '⭐ ATUAL' : unlocked ? '✅ Desbloqueado' : '🔒 Bloqueado'}
            </span>
          </div>

          <div class="relative w-full aspect-square rounded-2xl overflow-hidden bg-slate-950 border border-white/10 mb-3">
            <div class="w-full h-full ${unlocked ? '' : 'blur-md brightness-50 scale-105'} transition-all">
              ${getWojakSVG(arch.id)}
            </div>
            ${
              !unlocked
                ? `<div class="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/50 p-3 text-center">
                    <span class="text-3xl mb-1">🔒</span>
                    <span class="text-xs font-extrabold text-white">Alcance o Nível ${arch.minLevel}</span>
                  </div>`
                : ''
            }
          </div>

          <h3 class="font-display font-black text-base uppercase leading-tight ${
            unlocked && arch.minLevel >= 100 ? 'text-cosmic' : unlocked && arch.minLevel >= 70 ? 'text-gold-legend' : 'text-white'
          }">
            ${unlocked ? arch.name : '??? Arquétipo Oculto ???'}
          </h3>
          <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">
            ${unlocked ? arch.desc : 'Continue concluindo suas missões diárias para revelar esta forma.'}
          </p>
        </div>

        <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex justify-between items-center text-[11px] text-slate-400">
          <span>${arch.league}</span>
          <span class="font-mono">${getTotalXPAtLevelStart(arch.minLevel).toLocaleString('pt-BR')} XP</span>
        </div>
      </div>
    `;
  }).join('');
  parseAllEmojis(grid);
}

function setLeagueFilter(filter) {
  currentLeagueFilter = filter;
  sfx.playClick();
  document.querySelectorAll('.league-btn').forEach(btn => {
    if (btn.dataset.league === filter) {
      btn.className = 'league-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 transition';
    } else {
      btn.className = 'league-btn px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 transition';
    }
  });
  renderRanking();
}

function renderRanking() {
  const tbody = document.getElementById('ranking-table-body');
  let list = getFullLeaderboard();

  if (currentLeagueFilter === 'amigos') {
    list = list.filter(p => p.isFriend || p.isUser);
  } else if (currentLeagueFilter === 'proximos') {
    const uIdx = list.findIndex(p => p.isUser);
    const start = Math.max(0, uIdx - 4);
    const end = Math.min(list.length, uIdx + 5);
    list = list.slice(start, end);
  } else if (currentLeagueFilter === 'elite') {
    list = list.filter(p => p.level >= 70 || p.isUser);
  }

  tbody.innerHTML = list.map(entry => {
    const medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`;
    const isHighTier = entry.level >= 70;
    const rowBg = entry.isUser
      ? 'bg-indigo-600/20 border-l-4 border-l-indigo-400 font-bold'
      : isHighTier
      ? 'bg-amber-500/5 hover:bg-amber-500/10'
      : 'hover:bg-slate-900/60';

    return `
      <tr class="${rowBg} transition">
        <td class="py-3.5 px-4 font-display font-black text-sm ${entry.rank <= 3 ? 'text-amber-400 text-base' : 'text-slate-400'}">
          ${medal}
        </td>
        <td class="py-3.5 px-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl overflow-hidden bg-slate-950 border ${isHighTier ? 'border-amber-400/70' : 'border-slate-700'} shrink-0">
              ${getWojakSVG(entry.archetype.id)}
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-bold text-xs sm:text-sm ${entry.level >= 100 ? 'text-cosmic' : isHighTier ? 'text-amber-200' : 'text-white'}">${escapeHTML(entry.name)}</span>
                ${isHighTier ? '<span class="text-xs">👑</span>' : ''}
                ${entry.isUser ? '<span class="px-1.5 py-0.5 rounded bg-indigo-500 text-[10px] font-black text-white">VOCÊ</span>' : ''}
                ${entry.isVip ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400/40 text-[9px] font-black text-amber-300">VIP</span>' : ''}
                ${entry.isFriend ? '<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-[10px] font-black text-emerald-300">AMIGO</span>' : ''}
                ${entry.isSandboxFlagged ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-[9px] font-bold text-amber-300">SANDBOX</span>' : ''}
              </div>
              <p class="text-[11px] text-slate-400 italic line-clamp-1">${escapeHTML(entry.quote)}</p>
            </div>
          </div>
        </td>
        <td class="py-3.5 px-4 hidden md:table-cell text-xs text-slate-300 font-semibold">
          ${entry.archetype.name}
        </td>
        <td class="py-3.5 px-4">
          <span class="px-2.5 py-1 rounded-lg border text-xs font-extrabold ${
            isHighTier ? 'bg-amber-500/15 border-amber-400/50 text-amber-300' : 'bg-slate-800 border-slate-700 text-indigo-300'
          }">
            Nv. ${entry.level}
          </span>
        </td>
        <td class="py-3.5 px-4 text-right font-mono text-xs sm:text-sm font-bold text-slate-200">
          ${entry.totalXp.toLocaleString('pt-BR')} XP
        </td>
        <td class="py-3.5 px-4 hidden sm:table-cell text-right">
          <span class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> Ativo
          </span>
        </td>
      </tr>
    `;
  }).join('');
  parseAllEmojis(tbody);
}

function renderShop() {
  const sysGrid = document.getElementById('system-shop-grid');
  sysGrid.innerHTML = SYSTEM_SHOP_ITEMS.map(item => `
    <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3">
      <div>
        <div class="flex items-center justify-between">
          <span class="text-2xl">${item.icon}</span>
          ${item.type === 'shield' ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300">Possui: ${state.shields}</span>` : ''}
        </div>
        <h4 class="font-bold text-sm text-white mt-2">${item.name}</h4>
        <p class="text-xs text-slate-400 mt-1">${item.desc}</p>
      </div>
      <button
        onclick="buySystemItem('${item.id}')"
        class="w-full py-2.5 rounded-xl font-extrabold text-xs transition ${
          state.coins >= item.cost
            ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20'
            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
        }"
      >Comprar • ${item.cost} 🪙</button>
    </div>
  `).join('');

  const customGrid = document.getElementById('custom-rewards-grid');
  customGrid.innerHTML = state.customRewards.map(r => `
    <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between gap-3 relative group">
      <button onclick="deleteCustomReward('${r.id}')" class="absolute top-2.5 right-2.5 text-slate-600 hover:text-red-400 text-xs opacity-0 group-hover:opacity-100 transition">✕</button>
      <h4 class="font-bold text-sm text-white pr-4">${escapeHTML(r.title)}</h4>
      <button
        onclick="redeemCustomReward('${r.id}')"
        class="w-full py-2.5 rounded-xl font-extrabold text-xs transition ${
          state.coins >= r.cost
            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
            : 'bg-slate-800 text-slate-500 cursor-not-allowed'
        }"
      >Resgatar • ${r.cost} 🪙</button>
    </div>
  `).join('');
  parseAllEmojis(sysGrid);
  parseAllEmojis(customGrid);
}

/* =========================================================================
   10. NAVIGATION, MODALS, TOASTS & VISUAL PARTICLES
   ========================================================================= */
function switchTab(tabId) {
  currentTab = tabId;
  sfx.playClick();

  document.querySelectorAll('.tab-section').forEach(sec => sec.classList.add('hidden'));
  document.getElementById(`tab-${tabId}`).classList.remove('hidden');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    if (btn.dataset.tab === tabId) {
      btn.classList.add('bg-indigo-600', 'text-white', 'shadow-md');
      btn.classList.remove('text-slate-400', 'hover:text-white');
    } else {
      btn.classList.remove('bg-indigo-600', 'text-white', 'shadow-md');
      btn.classList.add('text-slate-400', 'hover:text-white');
    }
  });

  if (tabId === 'escalada') renderEscaladaGallery();
  if (tabId === 'roleta') renderRoulette();
  if (tabId === 'ranking') renderRanking();
  if (tabId === 'loja') renderShop();
  if (tabId === 'perfil') renderProfileAndGithubHeatmap();
  parseAllEmojis(document.getElementById(`tab-${tabId}`));
}

function toggleSound() {
  sfx.muted = !sfx.muted;
  state.soundMuted = sfx.muted;
  saveState();
  renderHeaderAndCharacter();
  parseAllEmojis(document.getElementById('sound-toggle-btn'));
  if (!sfx.muted) sfx.playClick();
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const colors = {
    info: 'border-indigo-500/50 bg-slate-900/95 text-indigo-100',
    success: 'border-emerald-500/60 bg-slate-900/95 text-emerald-100',
    error: 'border-red-500/60 bg-slate-900/95 text-red-100'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-3 rounded-2xl border shadow-2xl text-xs font-bold backdrop-blur-md animate-pop ${colors[type] || colors.info}`;
  el.textContent = message;
  container.appendChild(el);
  parseAllEmojis(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.3s ease';
    setTimeout(() => el.remove(), 300);
  }, 3800);
}

function spawnFloatingText(text, x, y, color = '#38bdf8') {
  const el = document.createElement('div');
  el.className = 'xp-floater text-sm sm:text-base drop-shadow-lg';
  el.style.left = `${(x || window.innerWidth / 2) - 40}px`;
  el.style.top = `${(y || window.innerHeight / 2) - 10}px`;
  el.style.color = color;
  el.textContent = text;
  document.body.appendChild(el);
  parseAllEmojis(el);
  setTimeout(() => el.remove(), 1200);
}

function openLevelUpModal(newLevel, coinsBonus) {
  const arch = getArchetypeForLevel(newLevel);
  document.getElementById('levelup-new-lvl').textContent = newLevel;
  document.getElementById('levelup-archetype-name').textContent = arch.name;
  document.getElementById('levelup-message').textContent = arch.quote;
  document.getElementById('levelup-coins-bonus').textContent = coinsBonus;
  document.getElementById('levelup-avatar-box').innerHTML = getWojakSVG(arch.id, true);

  const modal = document.getElementById('levelup-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  parseAllEmojis(modal);
}

function closeLevelUpModal() {
  const modal = document.getElementById('levelup-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

/* =========================================================================
   10B. CHAD VIP & THEME MONETIZATION SYSTEM
   ========================================================================= */
function openVipModal() {
  sfx.playClick();
  const modal = document.getElementById('vip-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  parseAllEmojis(modal);
}

function closeVipModal() {
  const modal = document.getElementById('vip-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function activateVipKey() {
  const inp = document.getElementById('vip-key-input');
  const code = (inp?.value || '').trim().toUpperCase();
  const validKeys = ['CHAD-VIP-2026', 'ESCALADA-PRO', 'SINGULARIDADE-VIP'];

  if (!validKeys.includes(code)) {
    sfx.playError();
    showToast('❌ Chave VIP inválida! Verifique o código digitado.', 'error');
    return;
  }

  state.isVip = true;
  state.activeTheme = 'gold';
  inp.value = '';
  sfx.playRareWin();
  launchConfetti(90);
  saveState();
  renderAll();
  closeVipModal();
  showToast('👑 PASSE CHAD VIP ATIVADO! Temas exclusivos, +15% Coins e tickets instantâneos liberados!', 'success');
}

function setAppTheme(themeName) {
  if (!state.isVip && themeName !== 'default') {
    sfx.playError();
    showToast('🔒 Ative o Passe Chad VIP para desbloquear temas visuais exclusivos!', 'info');
    return;
  }
  state.activeTheme = themeName;
  sfx.playClick();
  saveState();
  applySavedTheme();
  showToast(`🎨 Tema visual "${themeName.toUpperCase()}" aplicado!`, 'success');
}

function openSettingsModal() {
  document.getElementById('settings-username-input').value = state.username;
  const bioInp = document.getElementById('settings-bio-input');
  if (bioInp) bioInp.value = state.bio || '';
  const modal = document.getElementById('settings-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function openEditProfileModal() {
  openSettingsModal();
  setTimeout(() => document.getElementById('settings-username-input').focus(), 100);
}

function closeSettingsModal() {
  const modal = document.getElementById('settings-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function saveUsername() {
  const val = document.getElementById('settings-username-input').value.trim();
  const bioVal = document.getElementById('settings-bio-input')?.value.trim();
  if (val) state.username = val;
  if (bioVal !== undefined) state.bio = bioVal || 'Construindo disciplina um dia de cada vez na Grande Escalada.';
  saveState();
  renderAll();
  closeSettingsModal();
  showToast('✅ Perfil atualizado com sucesso!', 'success');
}

function simulateJumpToLevel(targetLvl) {
  state.level = targetLvl;
  state.xp = 0;
  state.totalXp = getTotalXPAtLevelStart(targetLvl) + 10;
  state.coins += 250;
  state.isSandboxFlagged = true;
  recordAuditEvent(`🔮 Máquina do Tempo usada (Nível ${targetLvl}) — Perfil marcado como Sandbox.`, 0);
  saveState();
  renderAll();
  closeSettingsModal();
  sfx.playLevelUp();
  triggerScreenShake();
  launchConfetti(80);
  showToast(`🔮 Simulação ativada: Você saltou para o Nível ${targetLvl}!`, 'success');
}

function exportSaveData() {
  const json = JSON.stringify(state);
  const temp = document.createElement('textarea');
  temp.value = json;
  document.body.appendChild(temp);
  temp.select();
  document.execCommand('copy');
  document.body.removeChild(temp);
  showToast('💾 Código de backup copiado para sua área de transferência!', 'success');
}

function confirmResetProgress() {
  closeSettingsModal();
  const modal = document.getElementById('confirm-modal');
  document.getElementById('confirm-modal-title').textContent = 'Resetar toda sua jornada?';
  document.getElementById('confirm-modal-desc').textContent = 'Você voltará ao Nível 1 (Resto de Chorume Digital) e perderá suas moedas e histórico.';
  document.getElementById('confirm-modal-action-btn').onclick = () => {
    localStorage.removeItem(STORAGE_KEY);
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    saveState();
    closeConfirmModal();
    renderAll();
    showToast('🔄 Jornada reiniciada do zero.', 'info');
  };
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeConfirmModal() {
  const modal = document.getElementById('confirm-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function showStreakInfo() {
  const bonus = Math.min(state.streak * 10, 100);
  showToast(`🔥 Ofensiva atual: ${state.streak} dia(s)! Bônus ativo de +${bonus}% XP em todas as missões.`, 'info');
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* Confetti Particle Canvas System */
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function launchConfetti(amount = 40) {
  const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#38bdf8', '#fde047'];
  for (let i = 0; i < amount; i++) {
    particles.push({
      x: window.innerWidth * (0.25 + Math.random() * 0.5),
      y: window.innerHeight * 0.45,
      vx: (Math.random() - 0.5) * 15,
      vy: (Math.random() - 0.85) * 15,
      size: 5 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      rot: Math.random() * 360
    });
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.35;
    p.alpha -= 0.016;
    p.rot += 6;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
    ctx.restore();
  }
  requestAnimationFrame(animateParticles);
}

setInterval(() => {
  const banner = document.getElementById('active-buff-banner');
  if (isDoubleXpActive()) {
    banner.classList.remove('hidden');
    const rem = Math.max(0, Math.floor((state.doubleXpUntil - Date.now()) / 1000));
    const m = String(Math.floor(rem / 60)).padStart(2, '0');
    const s = String(rem % 60).padStart(2, '0');
    document.getElementById('active-buff-timer').textContent = `${m}:${s}`;
  } else {
    banner.classList.add('hidden');
  }
}, 1000);

window.onload = function () {
  sfx.muted = !!state.soundMuted;
  checkDailyRollover();
  switchTab('dashboard');
  renderAll();
  animateParticles();
};

/* =========================================================================
   11. DISCIPLINE STAKE CONTRACT
   ========================================================================= */
function renderStakeWidget() {
  const box = document.getElementById('stake-widget-body');
  const badge = document.getElementById('stake-status-badge');
  if (!box || !badge) return;

  const today = getTodayDateStr();
  if (state.stake && state.stake.date === today) {
    if (state.stake.resolved) {
      badge.textContent = '✅ Cumprido';
      badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300';
      box.innerHTML = `<p class="text-emerald-300 font-bold">Você cumpriu a meta de ${state.stake.targetTasks} missões hoje e embolsou +${state.stake.amount * 2} 🪙!</p>`;
    } else {
      badge.textContent = `Em Andamento (${state.completedTodayCount}/${state.stake.targetTasks})`;
      badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300';
      box.innerHTML = `<p>Aposta ativa de <strong>${state.stake.amount} 🪙</strong>: conclua <strong>${state.stake.targetTasks} missões</strong> hoje para ganhar <strong>${state.stake.amount * 2} 🪙</strong>!</p>`;
    }
  } else {
    badge.textContent = 'Disponível';
    badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300';
    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mt-1">
        <span class="text-[11px] text-slate-300">Aposte <strong>100 🪙</strong> que fará <strong>3 missões</strong> hoje:</span>
        <button onclick="createDisciplineStake(100, 3)" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] transition shrink-0">
          Apostar 100 🪙 → 200 🪙
        </button>
      </div>
    `;
  }
  parseAllEmojis(box);
}

function createDisciplineStake(amount, targetTasks) {
  if (state.coins < amount) {
    sfx.playError();
    showToast('❌ Você precisa de pelo menos 100 $WOJAK Coins para firmar este contrato.', 'error');
    return;
  }
  state.coins -= amount;
  state.stake = { date: getTodayDateStr(), amount, targetTasks, resolved: false };
  sfx.playPurchase();
  saveState();
  renderAll();
  showToast(`🤝 Contrato firmado! Conclua ${targetTasks} missões hoje para ganhar ${amount * 2} Coins!`, 'success');
}

/* =========================================================================
   12. COSMETIC ACCESSORY ROULETTE & WARDROBE
   ========================================================================= */
let currentWheelRotation = 0;
let isSpinningWheel = false;

function buyRouletteTicket() {
  const weekKey = getWeekKeyStr();
  if (state.ticketBuyWeek !== weekKey) {
    state.ticketBuyWeek = weekKey;
    state.ticketBoughtThisWeek = 0;
  }
  if ((state.ticketBoughtThisWeek || 0) >= 2) {
    sfx.playError();
    showToast('🎟️ Você já comprou os 2 Tickets semanais com moedas! Use o botão Vídeo Grátis.', 'info');
    return;
  }
  if (state.coins < 350) {
    sfx.playError();
    showToast('❌ Você precisa de 350 $WOJAK Coins para comprar 1 Ticket.', 'error');
    return;
  }
  state.coins -= 350;
  state.ticketBoughtThisWeek = (state.ticketBoughtThisWeek || 0) + 1;
  state.tickets = (state.tickets || 0) + 1;
  sfx.playPurchase();
  saveState();
  renderAll();
  showToast(`🎟️ +1 Ticket adquirido (${state.ticketBoughtThisWeek}/2 nesta semana)!`, 'success');
}

let adCountdownTimer = null;

function getRemainingAdTicketsToday() {
  const today = getTodayDateStr();
  if (state.adTicketsDate !== today) return 2;
  return Math.max(0, 2 - (state.adTicketsClaimedToday || 0));
}

function watchRewardedVideoForTicket() {
  const rem = getRemainingAdTicketsToday();
  if (rem <= 0) {
    sfx.playError();
    showToast('🎬 Você já resgatou os 2 Tickets diários de hoje! Volte amanhã.', 'info');
    return;
  }

  if (state.isVip) {
    claimRewardedAdTicket();
    return;
  }

  const modal = document.getElementById('rewarded-ad-modal');
  const countText = document.getElementById('ad-countdown-text');
  const bar = document.getElementById('ad-progress-bar');
  const claimBtn = document.getElementById('claim-ad-ticket-btn');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  claimBtn.disabled = true;
  claimBtn.className = 'w-full py-3 rounded-xl bg-slate-800 text-slate-500 font-black text-xs uppercase tracking-wider transition';
  claimBtn.textContent = 'Aguarde o fim do vídeo...';

  let sec = 5;
  countText.textContent = `${sec}s`;
  bar.style.width = '0%';

  if (adCountdownTimer) clearInterval(adCountdownTimer);
  adCountdownTimer = setInterval(() => {
    sec -= 1;
    const pct = Math.min(100, ((5 - sec) / 5) * 100);
    bar.style.width = `${pct}%`;
    if (sec > 0) {
      countText.textContent = `${sec}s`;
    } else {
      clearInterval(adCountdownTimer);
      adCountdownTimer = null;
      countText.textContent = '✅ Concluído!';
      claimBtn.disabled = false;
      claimBtn.className = 'w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg transition';
      claimBtn.textContent = '🎟️ Resgatar +1 Ticket Agora';
      parseAllEmojis(claimBtn);
    }
  }, 1000);
}

function claimRewardedAdTicket() {
  const today = getTodayDateStr();
  if (state.adTicketsDate !== today) {
    state.adTicketsDate = today;
    state.adTicketsClaimedToday = 0;
  }
  if (state.adTicketsClaimedToday >= 2) return;

  state.adTicketsClaimedToday += 1;
  state.tickets = (state.tickets || 0) + 1;
  sfx.playPurchase();
  saveState();
  renderAll();

  const modal = document.getElementById('rewarded-ad-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  showToast(state.isVip ? '👑 Ticket VIP resgatado instantaneamente!' : '🎟️ +1 Ticket ganho pelo anúncio recompensado!', 'success');
}

function renderRoulette() {
  const countEl = document.getElementById('roleta-tickets-count');
  if (countEl) countEl.textContent = state.tickets || 0;
  const adRemEl = document.getElementById('ad-tickets-remaining');
  if (adRemEl) adRemEl.textContent = getRemainingAdTicketsToday();

  const svg = document.getElementById('roulette-svg');
  if (svg && !svg.dataset.built) {
    const n = ACCESSORIES_CATALOG.length;
    const sliceDeg = 360 / n;
    let paths = '';
    ACCESSORIES_CATALOG.forEach((acc, i) => {
      const startAngle = (i * sliceDeg - 90) * (Math.PI / 180);
      const endAngle = ((i + 1) * sliceDeg - 90) * (Math.PI / 180);
      const x1 = 150 + 145 * Math.cos(startAngle);
      const y1 = 150 + 145 * Math.sin(startAngle);
      const x2 = 150 + 145 * Math.cos(endAngle);
      const y2 = 150 + 145 * Math.sin(endAngle);
      const midAngle = ((i + 0.5) * sliceDeg - 90) * (Math.PI / 180);
      const tx = 150 + 98 * Math.cos(midAngle);
      const ty = 150 + 98 * Math.sin(midAngle);
      const fill = i % 2 === 0 ? '#1e1b4b' : '#0f172a';
      paths += `
        <path d="M150,150 L${x1},${y1} A145,145 0 0,1 ${x2},${y2} Z" fill="${fill}" stroke="#334155" stroke-width="1.5"/>
        <text x="${tx}" y="${ty}" font-size="22" text-anchor="middle" dominant-baseline="central">${acc.icon}</text>
      `;
    });
    svg.innerHTML = paths;
    svg.dataset.built = '1';
  }

  const grid = document.getElementById('wardrobe-grid');
  if (!grid) return;
  const unlocked = state.unlockedAccessories || [];
  grid.innerHTML = ACCESSORIES_CATALOG.map(acc => {
    const isUnlocked = unlocked.includes(acc.id);
    const isEquipped = state.equippedAccessory === acc.id;
    return `
      <div class="p-3 rounded-2xl border flex flex-col justify-between gap-2 ${
        isEquipped
          ? 'bg-purple-600/25 border-purple-400'
          : isUnlocked
          ? 'bg-slate-900/90 border-slate-700'
          : 'bg-slate-950/60 border-slate-800/70 opacity-55'
      }">
        <div class="flex items-center justify-between">
          <span class="text-2xl ${isUnlocked ? '' : 'grayscale'}">${acc.icon}</span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800" style="color:${acc.color}">${acc.rarity}</span>
        </div>
        <div>
          <p class="text-xs font-bold text-white leading-tight">${isUnlocked ? acc.name : '??? Bloqueado ???'}</p>
        </div>
        ${
          isUnlocked
            ? `<button onclick="equipAccessory('${acc.id}')" class="w-full py-1.5 rounded-xl text-[11px] font-extrabold transition ${
                isEquipped ? 'bg-emerald-500 text-slate-950' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }">${isEquipped ? '✓ Equipado' : 'Equipar'}</button>`
            : `<span class="text-[10px] text-slate-500 font-semibold text-center py-1">Ganhe na Roleta</span>`
        }
      </div>
    `;
  }).join('');
  parseAllEmojis(grid);
}

function pickWeightedAccessoryIndex() {
  const totalWeight = ACCESSORIES_CATALOG.reduce((acc, item) => acc + (item.weight || 10), 0);
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < ACCESSORIES_CATALOG.length; i++) {
    roll -= (ACCESSORIES_CATALOG[i].weight || 10);
    if (roll <= 0) return i;
  }
  return 0;
}

function spinRoulette() {
  if (isSpinningWheel) return;
  if ((state.tickets || 0) < 1) {
    sfx.playError();
    showToast('🎟️ Você não tem Tickets! Assista um vídeo grátis ou compre por 350 Coins.', 'error');
    return;
  }

  state.tickets -= 1;
  isSpinningWheel = true;
  saveState();
  renderHeaderAndCharacter();
  const countEl = document.getElementById('roleta-tickets-count');
  if (countEl) countEl.textContent = state.tickets;

  const n = ACCESSORIES_CATALOG.length;
  const winIndex = pickWeightedAccessoryIndex();
  const sliceDeg = 360 / n;
  const targetAngle = 360 - (winIndex * sliceDeg + sliceDeg / 2);
  const extraSpins = 360 * 6;
  currentWheelRotation += extraSpins + ((targetAngle - (currentWheelRotation % 360) + 360) % 360);

  const wheel = document.getElementById('roulette-wheel-spinner');
  if (wheel) wheel.style.transform = `rotate(${currentWheelRotation}deg)`;
  sfx.playRouletteSpin(4200);

  setTimeout(() => {
    isSpinningWheel = false;
    const won = ACCESSORIES_CATALOG[winIndex];
    state.unlockedAccessories = state.unlockedAccessories || [];
    const banner = document.getElementById('roulette-result-banner');

    if (state.unlockedAccessories.includes(won.id)) {
      state.coins += 120;
      grantProgress({ baseXp: 80, baseCoins: 0 });
      if (banner) {
        banner.innerHTML = `Você tirou <strong>${won.icon} ${won.name}</strong> (repetido) e ganhou <strong>+120 🪙 Coins & +80 XP</strong> de compensação!`;
        parseAllEmojis(banner);
      }
      showToast(`🪙 Item repetido! Você ganhou +120 Coins e +80 XP.`, 'info');
    } else {
      state.unlockedAccessories.push(won.id);
      state.equippedAccessory = won.id;
      launchConfetti(won.rarity === 'Mítico' || won.rarity === 'Lendário' ? 110 : 65);
      sfx.playRareWin();
      if (banner) {
        banner.innerHTML = `🎉 PARABÉNS! Você desbloqueou e vestiu: <strong class="text-purple-300">${won.icon} ${won.name} (${won.rarity})</strong>!`;
        parseAllEmojis(banner);
      }
      showToast(`🎉 Novo adereço equipado no seu Wojak: ${won.name}!`, 'success');
    }

    saveState();
    renderAll();
  }, 4300);
}

function equipAccessory(accId) {
  state.equippedAccessory = accId;
  sfx.playClick();
  saveState();
  renderAll();
  if (accId) {
    const acc = ACCESSORIES_CATALOG.find(a => a.id === accId);
    showToast(`✨ Adereço equipado: ${acc ? acc.name : ''}`, 'success');
  } else {
    showToast('Adereço removido do avatar.', 'info');
  }
}

/* =========================================================================
   12B. USER PROFILE & GITHUB-STYLE 52-WEEK ANNUAL HEATMAP
   ========================================================================= */
function renderProfileAndGithubHeatmap() {
  const arch = getArchetypeForLevel(state.level);
  const avatarEl = document.getElementById('profile-big-avatar');
  if (avatarEl) avatarEl.innerHTML = getWojakSVG(arch.id, true);

  const uName = document.getElementById('profile-username');
  if (uName) uName.textContent = state.username;
  const lvlPill = document.getElementById('profile-level-pill');
  if (lvlPill) lvlPill.textContent = `Nível ${state.level}`;
  const archSub = document.getElementById('profile-archetype-subtitle');
  if (archSub) archSub.textContent = `${arch.name} • ${arch.league}`;
  const bioEl = document.getElementById('profile-bio-text');
  if (bioEl) bioEl.textContent = `"${state.bio || 'Construindo disciplina um dia de cada vez na Grande Escalada.'}"`;

  const honorPill = document.getElementById('profile-honor-pill');
  if (honorPill) {
    honorPill.textContent = state.isSandboxFlagged ? '⚠️ Modo Sandbox' : `🛡️ Honra ${state.honorScore ?? 100}%`;
  }

  const unlockedCount = (state.unlockedAccessories || []).length;
  const accCountEl = document.getElementById('profile-accessories-count');
  if (accCountEl) accCountEl.textContent = `${unlockedCount}/${ACCESSORIES_CATALOG.length}`;
  const statAcc = document.getElementById('stat-accessories');
  if (statAcc) statAcc.textContent = `${unlockedCount}/${ACCESSORIES_CATALOG.length}`;

  const tDone = document.getElementById('stat-tasks-done');
  if (tDone) tDone.textContent = state.stats.tasksDone;
  const bStreak = document.getElementById('stat-best-streak');
  if (bStreak) bStreak.textContent = `${state.bestStreak} dia${state.bestStreak > 1 ? 's' : ''}`;
  const critsEl = document.getElementById('stat-crits');
  if (critsEl) critsEl.textContent = state.stats.crits;

  const gridEl = document.getElementById('github-heatmap-grid');
  const monthsEl = document.getElementById('github-months-row');
  if (gridEl && monthsEl) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() - 364 - today.getDay());

    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    let colsHtml = '';
    let monthsHtml = '';
    let lastMonth = -1;
    let totalYearTasks = 0;

    for (let w = 0; w < 53; w++) {
      const weekDate = new Date(start);
      weekDate.setDate(start.getDate() + w * 7);
      const m = weekDate.getMonth();
      if (m !== lastMonth) {
        monthsHtml += `<span class="w-[14px] overflow-visible whitespace-nowrap">${monthNames[m]}</span>`;
        lastMonth = m;
      } else {
        monthsHtml += `<span class="w-[14px]"></span>`;
      }

      let daysHtml = '';
      for (let d = 0; d < 7; d++) {
        const cellDate = new Date(start);
        cellDate.setDate(start.getDate() + w * 7 + d);
        if (cellDate > today) {
          daysHtml += `<div class="github-cell opacity-0"></div>`;
          continue;
        }
        const key = `${cellDate.getFullYear()}-${String(cellDate.getMonth() + 1).padStart(2, '0')}-${String(cellDate.getDate()).padStart(2, '0')}`;
        const count = (state.activityLog && state.activityLog[key]) || 0;
        totalYearTasks += count;

        let bg = 'bg-[#161b22] border border-slate-800/80';
        if (count >= 6) bg = 'bg-[#39d353]';
        else if (count >= 4) bg = 'bg-[#26a641]';
        else if (count >= 2) bg = 'bg-[#006d32]';
        else if (count >= 1) bg = 'bg-[#0e4429]';

        const dateLabel = cellDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
        daysHtml += `<div title="${count} missões concluídas em ${dateLabel}" class="github-cell ${bg} transition hover:ring-1 hover:ring-white/60"></div>`;
      }
      colsHtml += `<div class="flex flex-col gap-[3px]">${daysHtml}</div>`;
    }

    monthsEl.innerHTML = monthsHtml;
    gridEl.innerHTML = colsHtml;
    const totalEl = document.getElementById('annual-contributions-total');
    if (totalEl) totalEl.textContent = totalYearTasks.toLocaleString('pt-BR');
  }

  const achGrid = document.getElementById('achievements-grid');
  if (achGrid) {
    achGrid.innerHTML = ACHIEVEMENTS_LIST.map(a => {
      const done = a.check(state);
      return `
        <div class="p-3.5 rounded-2xl border flex items-center gap-3 ${
          done ? 'bg-amber-500/10 border-amber-500/35' : 'bg-slate-950/60 border-slate-800/80 opacity-50'
        }">
          <span class="text-2xl ${done ? '' : 'grayscale'}">${a.icon}</span>
          <div>
            <h4 class="font-bold text-xs text-white">${a.title}</h4>
            <p class="text-[11px] text-slate-400 mt-0.5">${a.desc}</p>
          </div>
        </div>
      `;
    }).join('');
    parseAllEmojis(achGrid);
  }
}

/* =========================================================================
   13. OFFLINE MULTIPLAYER FRIEND CODES & HONOR AUDIT MODAL
   ========================================================================= */
function copyFriendCode() {
  const rawObj = {
    n: state.username,
    l: state.level,
    x: state.totalXp,
    s: state.streak,
    h: state.honorScore ?? 100,
    sb: state.isSandboxFlagged ? 1 : 0,
    t: state.stats.tasksDone
  };
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify(rawObj))));
  const sig = computeIntegrityHash(payload);
  const code = `WJK1-${payload}.${sig}`;

  const temp = document.createElement('textarea');
  temp.value = code;
  document.body.appendChild(temp);
  temp.select();
  document.execCommand('copy');
  document.body.removeChild(temp);
  sfx.playClick();
  showToast('📋 Código assinado copiado! Envie no WhatsApp para desafiar seus amigos.', 'success');
}

function importFriendCode() {
  const input = document.getElementById('friend-code-input');
  const raw = (input?.value || '').trim();
  if (!raw.startsWith('WJK1-') || !raw.includes('.')) {
    sfx.playError();
    showToast('❌ Código inválido! Certifique-se de colar o código completo começando com WJK1-.', 'error');
    return;
  }

  try {
    const body = raw.slice(5);
    const dotIdx = body.lastIndexOf('.');
    const payload = body.slice(0, dotIdx);
    const sig = body.slice(dotIdx + 1);

    if (computeIntegrityHash(payload) !== sig) {
      sfx.playError();
      showToast('🛡️ Anti-Burla: Assinatura inválida! Este código foi alterado manualmente.', 'error');
      return;
    }

    const data = JSON.parse(decodeURIComponent(escape(atob(payload))));
    if (!data.n || typeof data.l !== 'number' || typeof data.x !== 'number') {
      throw new Error('Campos ausentes');
    }

    state.friends = state.friends || [];
    const existingIdx = state.friends.findIndex(f => f.name === data.n);
    const friendRecord = {
      id: 'friend_' + data.n,
      name: String(data.n).slice(0, 22),
      level: Math.max(1, Math.min(9999, data.l)),
      totalXp: Math.max(0, data.x),
      honorScore: data.h ?? 100,
      isSandboxFlagged: !!data.sb,
      quote: `"Streak: ${data.s || 1}d • ${data.t || 0} missões concluídas"`
    };

    if (existingIdx >= 0) {
      state.friends[existingIdx] = friendRecord;
    } else {
      state.friends.push(friendRecord);
    }

    input.value = '';
    sfx.playPurchase();
    saveState();
    renderAll();
    showToast(`🤝 Amigo "${friendRecord.name}" (Nv. ${friendRecord.level}) adicionado ao seu Ranking!`, 'success');
  } catch (e) {
    sfx.playError();
    showToast('❌ Não foi possível decodificar o código do amigo.', 'error');
  }
}

function openHonorModal() {
  const modal = document.getElementById('honor-modal');
  const statusEl = document.getElementById('honor-modal-status');
  const badgeEl = document.getElementById('honor-modal-badge');
  const logEl = document.getElementById('honor-audit-log');

  const score = state.honorScore ?? 100;
  if (state.isSandboxFlagged) {
    statusEl.textContent = 'Modo Sandbox (Simulador Usado)';
    statusEl.className = 'font-display font-black text-lg text-amber-400 mt-0.5';
    badgeEl.textContent = '🔮';
  } else if (score >= 80) {
    statusEl.textContent = `${score}% Íntegro (Verificado)`;
    statusEl.className = 'font-display font-black text-xl text-emerald-400 mt-0.5';
    badgeEl.textContent = '🛡️';
  } else {
    statusEl.textContent = `${score}% Atenção (Alertas Detectados)`;
    statusEl.className = 'font-display font-black text-xl text-red-400 mt-0.5';
    badgeEl.textContent = '⚠️';
  }

  const logs = state.auditLog || [];
  logEl.innerHTML = logs.length > 0
    ? logs.map(l => `<div>${escapeHTML(l)}</div>`).join('')
    : '<div class="text-emerald-400">✓ Nenhuma infração registrada. Histórico limpo!</div>';

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  parseAllEmojis(modal);
}

function closeHonorModal() {
  const modal = document.getElementById('honor-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

/* =========================================================================
   14. SHAREABLE WOJAK EVOLUTION CARD GENERATOR (HTML5 CANVAS -> PNG)
   ========================================================================= */
function openShareCardModal() {
  const modal = document.getElementById('sharecard-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  drawShareCardCanvas();
}

function closeShareCardModal() {
  const modal = document.getElementById('sharecard-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function drawShareCardCanvas() {
  const canvas = document.getElementById('share-card-canvas');
  if (!canvas) return;
  const c = canvas.getContext('2d');
  const arch = getArchetypeForLevel(state.level);
  const board = getFullLeaderboard();
  const rank = board.find(p => p.isUser)?.rank || 1;

  const grad = c.createLinearGradient(0, 0, 540, 675);
  grad.addColorStop(0, '#090b10');
  grad.addColorStop(0.5, '#13192b');
  grad.addColorStop(1, '#090b10');
  c.fillStyle = grad;
  c.fillRect(0, 0, 540, 675);

  c.strokeStyle = arch.color || '#6366f1';
  c.lineWidth = 6;
  c.strokeRect(18, 18, 504, 639);

  c.fillStyle = '#94a3b8';
  c.font = '800 15px Inter, sans-serif';
  c.textAlign = 'center';
  c.fillText('A GRANDE ESCALADA DO WOJAK', 270, 58);

  c.fillStyle = '#ffffff';
  c.font = '900 28px Inter, sans-serif';
  c.fillText(state.username, 270, 96);

  c.fillStyle = arch.color || '#818cf8';
  c.font = '800 16px Inter, sans-serif';
  c.fillText(`${arch.league.toUpperCase()} • RANK #${rank}`, 270, 124);

  const renderTextAndStats = () => {
    c.fillStyle = '#ffffff';
    c.font = '900 22px Inter, sans-serif';
    c.fillText(`NÍVEL ${state.level} — ${arch.name.toUpperCase()}`, 270, 445);

    const stats = [
      { label: 'STREAK', val: `${state.streak} DIAS` },
      { label: 'MISSÕES', val: `${state.stats.tasksDone}` },
      { label: 'XP TOTAL', val: `${state.totalXp.toLocaleString('pt-BR')}` }
    ];
    stats.forEach((st, idx) => {
      const bx = 46 + idx * 154;
      c.fillStyle = 'rgba(15, 23, 42, 0.9)';
      c.fillRect(bx, 480, 140, 82);
      c.strokeStyle = 'rgba(255,255,255,0.12)';
      c.lineWidth = 2;
      c.strokeRect(bx, 480, 140, 82);

      c.fillStyle = '#94a3b8';
      c.font = '700 12px Inter, sans-serif';
      c.fillText(st.label, bx + 70, 508);

      c.fillStyle = '#f8fafc';
      c.font = '900 20px Inter, sans-serif';
      c.fillText(st.val, bx + 70, 540);
    });

    c.fillStyle = state.isSandboxFlagged ? '#fbbf24' : '#34d399';
    c.font = '700 13px Inter, sans-serif';
    c.fillText(
      state.isSandboxFlagged ? 'MODO SANDBOX (SIMULADOR)' : `INTEGRIDADE VERIFICADA • HONRA ${state.honorScore ?? 100}%`,
      270,
      608
    );

    c.fillStyle = '#64748b';
    c.font = '600 12px Inter, sans-serif';
    c.fillText('Disciplina na vida real → Dopamina no jogo', 270, 636);
  };

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    c.save();
    c.beginPath();
    c.roundRect(145, 148, 250, 250, 24);
    c.clip();
    c.drawImage(img, 145, 148, 250, 250);
    c.restore();
    c.strokeStyle = arch.color || '#6366f1';
    c.lineWidth = 4;
    c.strokeRect(145, 148, 250, 250);
    renderTextAndStats();
  };
  img.onerror = () => {
    const svgMarkup = getFallbackSVG(arch.id).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const svgImg = new Image();
    svgImg.onload = () => {
      c.save();
      c.beginPath();
      c.roundRect(145, 148, 250, 250, 24);
      c.clip();
      c.drawImage(svgImg, 145, 148, 250, 250);
      c.restore();
      c.strokeStyle = arch.color || '#6366f1';
      c.lineWidth = 4;
      c.strokeRect(145, 148, 250, 250);
      URL.revokeObjectURL(url);
      renderTextAndStats();
    };
    svgImg.onerror = () => {
      c.fillStyle = '#1e293b';
      c.fillRect(145, 148, 250, 250);
      renderTextAndStats();
    };
    svgImg.src = url;
  };
  img.src = ARCHETYPE_IMAGES[arch.id] || '';
}

function downloadShareCard() {
  const canvas = document.getElementById('share-card-canvas');
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = `wojak-nivel-${state.level}-${state.username}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  sfx.playPurchase();
  showToast('⬇️ Card PNG baixado! Pronto para postar nos Stories ou WhatsApp.', 'success');
}


/* =========================================================================
   14. V7 UPGRADES: IMPORT SAVE, UNEQUIP ACCESSORY, SHARE ACCESSORY, ESC/BACKDROP
   ========================================================================= */
function importSaveData() {
  const raw = prompt('Cole aqui o código JSON do seu backup:');
  if (!raw) return;
  try {
    const parsed = JSON.parse(raw.trim());
    if (!parsed || typeof parsed.level !== 'number' || !Array.isArray(parsed.tasks)) {
      throw new Error('Formato inválido');
    }
    state = { ...DEFAULT_STATE, ...parsed };
    saveState();
    renderAll();
    closeSettingsModal();
    showToast('📥 Backup restaurado com sucesso!', 'success');
  } catch (err) {
    sfx.playError();
    showToast('❌ JSON de backup inválido ou corrompido.', 'error');
  }
}

exportSaveData = function () {
  const json = JSON.stringify(state);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(json)
      .then(() => showToast('💾 Código de backup copiado!', 'success'))
      .catch(() => prompt('Copie manualmente seu backup:', json));
  } else {
    prompt('Copie manualmente seu backup:', json);
  }
};

const _origCopyFriendCode = copyFriendCode;
copyFriendCode = function () {
  const inp = document.getElementById('my-friend-code-input');
  if (!inp) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(inp.value)
      .then(() => {
        sfx.playClick();
        showToast('📋 Seu Código de Rival foi copiado!', 'success');
      })
      .catch(() => _origCopyFriendCode());
  } else {
    _origCopyFriendCode();
  }
};

const _origRenderRoulette = renderRoulette;
renderRoulette = function () {
  _origRenderRoulette();
  const grid = document.getElementById('wardrobe-grid');
  if (grid && state.equippedAccessory) {
    const unequipCard = document.createElement('div');
    unequipCard.className = 'p-3 rounded-2xl border border-slate-700/80 bg-slate-900/70 flex flex-col justify-between gap-2';
    unequipCard.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="text-2xl">🚫</span>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-400">Base</span>
      </div>
      <p class="text-xs font-bold text-slate-300 leading-tight">Sem Adereço</p>
      <button onclick="equipAccessory(null)" class="w-full py-1.5 rounded-xl text-[11px] font-extrabold bg-slate-700 hover:bg-slate-600 text-white transition">
        Desequipar
      </button>
    `;
    grid.prepend(unequipCard);
  }
};

// Render equipped accessory overlay on Share Card PNG
const _origDrawShareCardCanvas = drawShareCardCanvas;
drawShareCardCanvas = function () {
  _origDrawShareCardCanvas();
  if (!state.equippedAccessory) return;
  const accSvg = getWearableAccessorySVG(state.equippedAccessory);
  if (!accSvg) return;
  const canvas = document.getElementById('share-card-canvas');
  if (!canvas) return;
  const c = canvas.getContext('2d');
  const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${accSvg}</svg>`;
  const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const accImg = new Image();
  accImg.onload = () => {
    setTimeout(() => {
      c.save();
      c.beginPath();
      c.roundRect(145, 148, 250, 250, 24);
      c.clip();
      c.drawImage(accImg, 145, 148, 250, 250);
      c.restore();
      URL.revokeObjectURL(url);
    }, 120);
  };
  accImg.src = url;
};

// Close modals on Escape key or backdrop click
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    ['vip-modal', 'settings-modal', 'confirm-modal', 'sharecard-modal', 'honor-modal', 'levelup-modal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
    });
  }
});

document.addEventListener('click', (e) => {
  if (e.target && e.target.id && e.target.id.endsWith('-modal')) {
    e.target.classList.add('hidden');
    e.target.classList.remove('flex');
  }
});


/* =========================================================================
   15. V8 PSYCHOLOGICAL TRIGGERS, JUICE, ATMOSPHERE & VARIABLE REWARDS
   ========================================================================= */

// 15A. Flying Loot Orbs (XP & Coins flying from task checkbox to HUD pills)
function spawnFlyingLoot(startX, startY) {
  if (startX == null || startY == null) return;
  const targets = [
    { el: document.getElementById('header-coins'), icon: '🪙', count: 5 },
    { el: document.getElementById('xp-progress-bar'), icon: '⚡', count: 4 }
  ];

  targets.forEach(({ el, icon, count }) => {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const destX = rect.left + rect.width / 2;
    const destY = rect.top + rect.height / 2;

    for (let i = 0; i < count; i++) {
      const orb = document.createElement('div');
      orb.className = 'flying-orb';
      orb.textContent = icon;
      const spreadX = (Math.random() - 0.5) * 70;
      const spreadY = (Math.random() - 0.5) * 50;
      orb.style.left = `${startX + spreadX}px`;
      orb.style.top = `${startY + spreadY}px`;
      document.body.appendChild(orb);

      const delay = i * 55;
      setTimeout(() => {
        const dx = destX - (startX + spreadX);
        const dy = destY - (startY + spreadY);
        orb.style.transform = `translate(${dx}px, ${dy}px) scale(0.55)`;
        orb.style.opacity = '0.15';
      }, 20 + delay);

      setTimeout(() => {
        orb.remove();
        if (i === count - 1) {
          const pill = el.closest('div') || el;
          pill.classList.remove('hud-pop');
          void pill.offsetWidth;
          pill.classList.add('hud-pop');
        }
      }, 760 + delay);
    }
  });
}

// 15B. Holographic 3D Foil Tilt on Wojak Portrait
(function initHoloPortraitTilt() {
  const box = document.getElementById('wojak-holo-box');
  if (!box) return;
  box.addEventListener('mousemove', (e) => {
    const rect = box.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pctX = (x / rect.width) * 100;
    const pctY = (y / rect.height) * 100;
    const rotY = ((x / rect.width) - 0.5) * 18;
    const rotX = (0.5 - (y / rect.height)) * 18;
    box.style.setProperty('--mx', `${pctX}%`);
    box.style.setProperty('--my', `${pctY}%`);
    box.style.transform = `perspective(500px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;
  });
  box.addEventListener('mouseleave', () => {
    box.style.transform = 'perspective(500px) rotateX(0deg) rotateY(0deg) scale(1)';
  });
})();

// 15C. Variable Reward: Chaos Mystery Chest (3-hit shatter mechanic)
let chaosChestHitsLeft = 3;
function openChaosChestModal() {
  chaosChestHitsLeft = 3;
  const modal = document.getElementById('chaoschest-modal');
  const icon = document.getElementById('chaos-chest-icon');
  const hitsLbl = document.getElementById('chaos-chest-hits');
  const rewardBox = document.getElementById('chaos-chest-reward-box');
  const closeBtn = document.getElementById('chaos-chest-close-btn');
  const sub = document.getElementById('chaos-chest-sub');
  if (!modal) return;

  icon.textContent = '🔮';
  hitsLbl.textContent = '3 cliques restantes';
  sub.innerHTML = 'Clique <strong>3 vezes</strong> no cristal para estilhaçá-lo e revelar sua recompensa surpresa!';
  rewardBox.classList.add('hidden');
  closeBtn.classList.add('hidden');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  sfx.playRareWin();
}

function hitChaosChest() {
  if (chaosChestHitsLeft <= 0) return;
  chaosChestHitsLeft -= 1;
  const btn = document.getElementById('chaos-chest-btn');
  const icon = document.getElementById('chaos-chest-icon');
  const hitsLbl = document.getElementById('chaos-chest-hits');

  btn.classList.remove('chest-shake-anim');
  void btn.offsetWidth;
  btn.classList.add('chest-shake-anim');
  triggerScreenShake();
  sfx.playBossHit();

  if (chaosChestHitsLeft === 2) {
    icon.textContent = '💎';
    hitsLbl.textContent = '2 cliques restantes...';
  } else if (chaosChestHitsLeft === 1) {
    icon.textContent = '⚡';
    hitsLbl.textContent = '1 clique! Vai quebrar!';
  } else {
    icon.textContent = '🎁';
    hitsLbl.textContent = 'ESTILHAÇADO!';
    sfx.playLevelUp();
    launchConfetti(110);

    const roll = Math.random();
    let rewardText = '';
    if (roll < 0.35) {
      state.tickets = (state.tickets || 0) + 1;
      rewardText = '🎟️ +1 Ticket da Roleta de Adereços!';
    } else if (roll < 0.70) {
      const bonus = 220;
      state.coins += bonus;
      rewardText = `🪙 +${bonus} $WOJAK Coins Bônus!`;
    } else {
      state.doubleXpUntil = Math.max(Date.now(), state.doubleXpUntil || 0) + 60 * 60 * 1000;
      rewardText = '🧪 Poção de XP em Dobro (2x) por 1 Hora!';
    }

    const rewardBox = document.getElementById('chaos-chest-reward-box');
    const closeBtn = document.getElementById('chaos-chest-close-btn');
    rewardBox.textContent = `RECOMPENSA: ${rewardText}`;
    rewardBox.classList.remove('hidden');
    closeBtn.classList.remove('hidden');

    saveState();
    renderAll();
  }
}

function closeChaosChestModal() {
  const modal = document.getElementById('chaoschest-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }
}

// 15D. Hook grantProgress for Flying Loot, Boss Hit Animation & Chaos Chest Drop
const _origGrantProgress = grantProgress;
grantProgress = function (opts) {
  const prevLevel = state.level;
  const prevArch = getArchetypeForLevel(prevLevel);
  window._lastPrevArchetype = prevArch;

  _origGrantProgress(opts);

  // Flying orbs from task checkbox
  if (opts && opts.eventX && opts.eventY) {
    spawnFlyingLoot(opts.eventX, opts.eventY);
  }

  // Boss hit flash & damage popup
  if (opts && opts.bossDamage > 0) {
    const bossEmoji = document.getElementById('boss-emoji');
    if (bossEmoji) {
      bossEmoji.classList.remove('boss-hit-anim');
      void bossEmoji.offsetWidth;
      bossEmoji.classList.add('boss-hit-anim');
      const bRect = bossEmoji.getBoundingClientRect();
      spawnFloatingText(`-${opts.bossDamage} HP!`, bRect.left + bRect.width / 2, bRect.top, '#f87171');
    }
  }

  // 14% chance of Chaos Chest drop on hard/epic tasks (when not leveling up simultaneously)
  if (state.level === prevLevel && opts && opts.baseXp >= 60 && Math.random() < 0.14) {
    setTimeout(() => openChaosChestModal(), 650);
  }
};

// 15E. Upgrade Level-Up Modal with Before/After Archetype Morph Reveal
const _origOpenLevelUpModal = openLevelUpModal;
openLevelUpModal = function (newLevel, coinsBonus) {
  _origOpenLevelUpModal(newLevel, coinsBonus);
  const newArch = getArchetypeForLevel(newLevel);
  const prevArch = window._lastPrevArchetype;
  const prevWrap = document.getElementById('levelup-prev-wrapper');
  const prevBox = document.getElementById('levelup-prev-avatar-box');
  const arrow = document.getElementById('levelup-morph-arrow');
  const newLbl = document.getElementById('levelup-new-badge-lbl');
  const mainBox = document.getElementById('levelup-avatar-box');

  if (mainBox) {
    mainBox.classList.remove('morph-reveal-anim');
    void mainBox.offsetWidth;
    mainBox.classList.add('morph-reveal-anim');
  }

  if (prevWrap && prevBox && arrow && newLbl) {
    if (prevArch && prevArch.id !== newArch.id) {
      prevBox.innerHTML = getWojakSVG(prevArch.id, false);
      prevWrap.classList.remove('hidden');
      prevWrap.classList.add('flex');
      arrow.classList.remove('hidden');
      newLbl.classList.remove('hidden');
    } else {
      prevWrap.classList.add('hidden');
      prevWrap.classList.remove('flex');
      arrow.classList.add('hidden');
      newLbl.classList.add('hidden');
    }
  }
};

// 15F. Zeigarnik Effect, Loss Aversion (After 20:00) & Fever Mode Combo HUD
const _origRenderHeaderAndCharacter = renderHeaderAndCharacter;
renderHeaderAndCharacter = function () {
  _origRenderHeaderAndCharacter();

  // 1) Fever Mode (3+ tasks today)
  const todayCount = state.completedTodayCount || 0;
  const feverPill = document.getElementById('fever-combo-pill');
  const feverText = document.getElementById('fever-combo-text');
  if (todayCount >= 3) {
    document.body.classList.add('fever-mode');
    if (feverPill && feverText) {
      feverPill.classList.remove('hidden');
      feverPill.classList.add('flex');
      feverText.textContent = `COMBO x${todayCount}`;
    }
  } else {
    document.body.classList.remove('fever-mode');
    if (feverPill) {
      feverPill.classList.add('hidden');
      feverPill.classList.remove('flex');
    }
  }

  // 2) Zeigarnik Near-Level-Up Pulse (>= 82% XP)
  const neededXp = getXPRequiredForLevel(state.level);
  const pct = Math.min(100, Math.round((state.xp / neededXp) * 100));
  const xpBar = document.getElementById('xp-progress-bar');
  const zHint = document.getElementById('zeigarnik-hint');
  if (xpBar && zHint) {
    if (pct >= 82) {
      xpBar.classList.add('zeigarnik-bar');
      zHint.classList.remove('hidden');
      const remXp = Math.max(1, neededXp - state.xp);
      zHint.textContent = `🔥 FALTA SÓ ${remXp} XP PARA SUBIR DE NÍVEL!`;
    } else {
      xpBar.classList.remove('zeigarnik-bar');
      zHint.classList.add('hidden');
    }
  }

  // 3) Loss Aversion: After 20:00 with 0 tasks today -> Wojak loses color + countdown warning
  const card = document.getElementById('character-card');
  const alertBanner = document.getElementById('daily-alert-banner');
  const now = new Date();
  const hour = now.getHours();
  if (card) {
    if (todayCount === 0 && hour >= 20) {
      card.classList.add('wojak-at-risk');
      if (alertBanner) {
        const minsLeft = (23 - hour) * 60 + (59 - now.getMinutes());
        const hStr = String(Math.floor(minsLeft / 60)).padStart(2, '0');
        const mStr = String(minsLeft % 60).padStart(2, '0');
        alertBanner.className = 'bg-red-500/20 border-b border-red-500/50 py-2 px-4 text-center text-xs font-extrabold text-red-200 animate-pulse';
        alertBanner.innerHTML = `🚨 RISCO CRÍTICO DE REGRESSÃO! Seu Wojak está perdendo a aura. Conclua 1 missão em <strong>${hStr}h ${mStr}m</strong> para salvar seu streak de ${state.streak} dia(s)!`;
      }
    } else {
      card.classList.remove('wojak-at-risk');
    }
  }
};

// 15G. Near-Miss Dramatic Slowdown on Roulette Spin
const _origSpinRoulette = spinRoulette;
spinRoulette = function () {
  const wheel = document.getElementById('roulette-wheel-spinner');
  if (wheel) {
    wheel.style.transition = 'transform 4.6s cubic-bezier(0.08, 0.92, 0.14, 1)';
  }
  _origSpinRoulette();
};

// 15H. Mountain Summit Progress Tracker in Escalada Tab
const _origRenderEscaladaGallery = renderEscaladaGallery;
renderEscaladaGallery = function () {
  _origRenderEscaladaGallery();
  const tracker = document.getElementById('mountain-summit-tracker');
  if (!tracker) return;
  const pct = Math.min(100, Math.round((state.level / 100) * 100));
  const currentArch = getArchetypeForLevel(state.level);
  tracker.innerHTML = `
    <div class="flex items-center justify-between text-xs font-extrabold mb-1.5">
      <span class="text-slate-300">🏔️ Altitude da Escalada: <strong class="text-indigo-300">${currentArch.name}</strong></span>
      <span class="text-amber-300">${pct}% até a Singularidade (Nv. 100)</span>
    </div>
    <div class="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
      <div class="h-full rounded-full bg-gradient-to-r from-slate-500 via-indigo-500 via-amber-400 to-fuchsia-500 transition-all duration-700" style="width: ${pct}%"></div>
    </div>
  `;
};

// 15I. Atmospheric Background Particles Matched to Player League Tier
let ambientTick = 0;
const _origAnimateParticles = animateParticles;
animateParticles = function () {
  ambientTick += 1;
  if (ambientTick % 14 === 0 && particles.length < 75) {
    const lvl = state.level || 1;
    if (lvl >= 85) {
      // Cosmic nebula stars
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -0.2 - Math.random() * 0.4,
        size: 2.5 + Math.random() * 3,
        color: Math.random() > 0.5 ? '#c084fc' : '#38bdf8',
        alpha: 0.55,
        rot: 0
      });
    } else if (lvl >= 50) {
      // Forge embers rising
      particles.push({
        x: Math.random() * canvas.width,
        y: canvas.height + 10,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -1.4 - Math.random() * 1.4,
        size: 3 + Math.random() * 3,
        color: Math.random() > 0.4 ? '#f97316' : '#facc15',
        alpha: 0.6,
        rot: 45
      });
    }
  }
  _origAnimateParticles();
};
