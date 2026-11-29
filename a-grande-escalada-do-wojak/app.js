/* =========================================================================
       1. WOJAK ARCHETYPES & CUSTOM VECTOR ART GENERATOR (SVG)
       Matches the 12 tiers from the user's reference image + Infinite Ascension
       ========================================================================= */
    const ARCHETYPES = [
      {
        id: 'chorume',
        minLevel: 1,
        maxLevel: 10,
        name: 'Resto de Chorume Digital',
        league: 'Liga Chorume',
        auraClass: 'aura-chorume',
        color: '#71717a',
        quote: '"Preso no algoritmo, olheiras profundas e zero dopamina natural. O fundo do poço é o trampolim."',
        desc: 'O ponto de partida. Cinzento, exausto da internet, mas pronto para dar o primeiro passo.'
      },
      {
        id: 'madrugada',
        minLevel: 11,
        maxLevel: 24,
        name: 'Nostálgico de Madrugada',
        league: 'Liga Madrugada',
        auraClass: 'aura-madrugada',
        color: '#3b82f6',
        quote: '"Caminhando na chuva com fones no ouvido, pensando na vida e organizando a mente."',
        desc: 'Você já saiu da inércia. Começou a criar hábitos básicos e refletir sobre seu futuro.'
      },
      {
        id: 'sol',
        minLevel: 25,
        maxLevel: 34,
        name: 'Apreciador de Sol',
        league: 'Liga Bloomer',
        auraClass: 'aura-sol',
        color: '#22c55e',
        quote: '"Vitamina D no rosto, camisa florida e cuidando das próprias raízes."',
        desc: 'A nuvem cinza dissipou. Você valoriza a saúde, a natureza e as pequenas vitórias diárias.'
      },
      {
        id: 'dopamina',
        minLevel: 35,
        maxLevel: 44,
        name: 'Operário da Dopamina',
        league: 'Liga CLT Guerreiro',
        auraClass: 'aura-dopamina',
        color: '#0ea5e9',
        quote: '"Café passado, boné ajustado e foco total no expediente. Nada abala sua ética de trabalho."',
        desc: 'Disciplina operacional. Você aprendeu a transformar esforço repetitivo em progresso constante.'
      },
      {
        id: 'boleto',
        minLevel: 45,
        maxLevel: 50,
        name: 'Sobrevivente do Boletão',
        league: 'Liga Suburbana',
        auraClass: 'aura-boleto',
        color: '#10b981',
        quote: '"Óculos escuros, camisa polo e energético na mão: os boletos tremem quando você abre o app do banco."',
        desc: 'Maturidade e resiliência. Você encara responsabilidades adultas sem perder a compostura.'
      },
      {
        id: 'academia',
        minLevel: 51,
        maxLevel: 60,
        name: 'Membro da Elite da Academia',
        league: 'Liga Maromba',
        auraClass: 'aura-academia',
        color: '#f97316',
        quote: '"O ferro não mente. 100kg no supino é sempre 100kg. Seu templo agora é blindado."',
        desc: 'Força física e mental inabaláveis. Meses de consistência esculpiram sua armadura.'
      },
      {
        id: 'erudito',
        minLevel: 61,
        maxLevel: 64,
        name: 'Membro da Elite (Erudito)',
        league: 'Liga Polímata',
        auraClass: 'aura-erudito',
        color: '#a855f7',
        quote: '"Músculos de aço e pilha de livros na mão: mente sã em corpo blindado."',
        desc: 'O equilíbrio supremo entre vigor físico e sede insaciável por conhecimento.'
      },
      {
        id: 'oraculo',
        minLevel: 65,
        maxLevel: 70,
        name: 'Oráculo de Três Neurônios',
        league: 'Liga Biblioteca',
        auraClass: 'aura-oraculo',
        color: '#ec4899',
        quote: '"Você já leu tanto que enxerga padrões ocultos na matriz da realidade."',
        desc: 'Sabedoria estratégica profunda. Suas decisões são calculadas e precisas.'
      },
      {
        id: 'chad',
        minLevel: 71,
        maxLevel: 84,
        name: 'Soberano da Mandíbula',
        league: 'Liga Chad Dourado',
        auraClass: 'aura-chad',
        color: '#eab308',
        quote: '"Sim. Eu acordei cedo, treinei, estudei e cumpri todas as minhas metas."',
        desc: 'Lendário. Sua presença inspira respeito e sua autodisciplina virou sua identidade.'
      },
      {
        id: 'cripto',
        minLevel: 85,
        maxLevel: 94,
        name: 'Magnata da Cripto-Ilusão',
        league: 'Liga Magnata',
        auraClass: 'aura-cripto',
        color: '#f59e0b',
        quote: '"Ele comprou? Pump it. Domínio total sobre ativos, tempo e oportunidades."',
        desc: 'Mestre dos recursos e da multiplicação de resultados. Tudo que toca prospera.'
      },
      {
        id: 'monge',
        minLevel: 95,
        maxLevel: 99,
        name: 'Monge do Vazio',
        league: 'Liga Transcendental',
        auraClass: 'aura-monge',
        color: '#c084fc',
        quote: '"Além da ansiedade, além da dopamina barata. Paz absoluta e controle total da mente."',
        desc: 'Serenidade inatingível. Você não precisa de motivação; você é a própria vontade.'
      },
      {
        id: 'singularidade',
        minLevel: 100,
        maxLevel: 999999,
        name: 'A Singularidade do Meme',
        league: 'Liga Cósmica ∞',
        auraClass: 'aura-singularidade',
        color: '#f43f5e',
        quote: '"Você transcendeu a matéria e o tempo. Uma lenda viva da Grande Escalada."',
        desc: 'O ápice absoluto atingido após anos de disciplina inquebrável.'
      }
    ];

    function getArchetypeForLevel(level) {
      for (let i = ARCHETYPES.length - 1; i >= 0; i--) {
        if (level >= ARCHETYPES[i].minLevel) return ARCHETYPES[i];
      }
      return ARCHETYPES[0];
    }

    /* Rich Custom SVG Generator for each of the 12 Wojak Archetypes */
    function getWojakSVG(archetypeId) {
      const svgs = {
        chorume: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <defs>
              <radialGradient id="bgChorume" cx="50%" cy="50%" r="70%">
                <stop offset="0%" stop-color="#27272a"/>
                <stop offset="100%" stop-color="#09090b"/>
              </radialGradient>
            </defs>
            <rect width="200" height="200" fill="url(#bgChorume)"/>
            <!-- Pixelated dungeon grid effect -->
            <g opacity="0.2" stroke="#52525b" stroke-width="1">
              <path d="M0 40H200M0 80H200M0 120H200M0 160H200M40 0V200M80 0V200M120 0V200M160 0V200"/>
            </g>
            <!-- Withered Neck & Shoulders -->
            <path d="M45 200 Q60 155 82 150 L118 150 Q140 155 155 200 Z" fill="#3f3f46" stroke="#18181b" stroke-width="3"/>
            <!-- Withered Gray Head -->
            <path d="M68 95 C65 55, 135 55, 132 95 C134 128, 118 152, 100 152 C82 152, 66 128, 68 95 Z" fill="#71717a" stroke="#18181b" stroke-width="3"/>
            <!-- Wrinkles & Shadows -->
            <path d="M80 68 Q100 73 120 68 M84 75 Q100 79 116 75" stroke="#27272a" stroke-width="2" fill="none"/>
            <!-- Dark Hollow Eyes -->
            <ellipse cx="86" cy="96" rx="10" ry="8" fill="#18181b"/>
            <ellipse cx="115" cy="96" rx="10" ry="8" fill="#18181b"/>
            <circle cx="86" cy="96" r="2.5" fill="#a1a1aa"/>
            <circle cx="115" cy="96" r="2.5" fill="#a1a1aa"/>
            <!-- Heavy Eye Bags -->
            <path d="M76 104 Q86 112 96 104 M105 104 Q115 112 125 104" stroke="#27272a" stroke-width="2.5" fill="none"/>
            <!-- Nose & Exhausted Mouth -->
            <path d="M100 96 L97 114 L104 115" stroke="#18181b" stroke-width="2.5" fill="none"/>
            <path d="M87 132 Q100 126 113 132" stroke="#18181b" stroke-width="2.5" fill="none"/>
            <!-- Gritty Noise Dots -->
            <g fill="#18181b" opacity="0.55">
              <circle cx="77" cy="118" r="1.5"/><circle cx="122" cy="115" r="1.5"/><circle cx="92" cy="140" r="1.5"/><circle cx="110" cy="139" r="1.5"/>
            </g>
          </svg>`,

        madrugada: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <defs>
              <linearGradient id="bgNight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0f172a"/>
                <stop offset="100%" stop-color="#1e293b"/>
              </linearGradient>
            </defs>
            <rect width="200" height="200" fill="url(#bgNight)"/>
            <!-- Rain streaks -->
            <g stroke="#60a5fa" stroke-width="1.5" opacity="0.35">
              <line x1="25" y1="15" x2="18" y2="45"/><line x1="65" y1="20" x2="58" y2="55"/>
              <line x1="150" y1="10" x2="142" y2="45"/><line x1="178" y1="50" x2="170" y2="85"/>
              <line x1="35" y1="95" x2="28" y2="125"/><line x1="165" y1="115" x2="158" y2="145"/>
            </g>
            <!-- Black Hoodie -->
            <path d="M38 200 C45 155, 155 155, 162 200 Z" fill="#09090b" stroke="#000" stroke-width="3"/>
            <!-- Pale Doomer Face -->
            <path d="M68 92 C66 56, 134 56, 132 92 C133 125, 118 148, 100 148 C82 148, 67 125, 68 92 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>
            <!-- Black Beanie Hat -->
            <path d="M64 84 C64 42, 136 42, 136 84 C120 76, 80 76, 64 84 Z" fill="#18181b" stroke="#000" stroke-width="3"/>
            <path d="M63 78 Q100 70 137 78" stroke="#3f3f46" stroke-width="2" fill="none"/>
            <!-- Tired Eyes & Pinkish Eyelids -->
            <ellipse cx="86" cy="95" rx="8" ry="5" fill="#fff" stroke="#0f172a" stroke-width="2"/>
            <ellipse cx="115" cy="95" rx="8" ry="5" fill="#fff" stroke="#0f172a" stroke-width="2"/>
            <circle cx="86" cy="95" r="2.5" fill="#0f172a"/>
            <circle cx="115" cy="95" r="2.5" fill="#0f172a"/>
            <path d="M77 101 Q86 107 95 101 M106 101 Q115 107 124 101" stroke="#94a3b8" stroke-width="2" fill="none"/>
            <!-- Nose & Stoic Mouth -->
            <path d="M100 94 L98 112 L104 113" stroke="#0f172a" stroke-width="2.2" fill="none"/>
            <path d="M89 128 L111 127" stroke="#0f172a" stroke-width="2.2"/>
          </svg>`,

        sol: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <rect width="200" height="200" fill="#bae6fd"/>
            <!-- Green Grass Hill -->
            <path d="M0 145 Q100 125 200 145 L200 200 L0 200 Z" fill="#4ade80"/>
            <!-- Bright Sun -->
            <circle cx="38" cy="38" r="22" fill="#fde047" stroke="#facc15" stroke-width="3"/>
            <!-- Floral Shirt -->
            <path d="M42 200 C50 152, 150 152, 158 200 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>
            <circle cx="72" cy="175" r="5" fill="#f43f5e"/><circle cx="125" cy="172" r="5" fill="#fde047"/><circle cx="95" cy="188" r="5" fill="#fb923c"/>
            <!-- Bloomer Healthy Head -->
            <path d="M70 90 C68 52, 132 52, 130 90 C131 122, 117 145, 100 145 C83 145, 69 122, 70 90 Z" fill="#fff1f2" stroke="#0f172a" stroke-width="3"/>
            <!-- Happy Eyes & Gentle Smile -->
            <circle cx="87" cy="92" r="3.5" fill="#0f172a"/>
            <circle cx="114" cy="92" r="3.5" fill="#0f172a"/>
            <path d="M80 84 Q87 80 93 84 M108 84 Q114 80 121 84" stroke="#0f172a" stroke-width="2" fill="none"/>
            <path d="M100 92 L98 109 L104 110" stroke="#0f172a" stroke-width="2.2" fill="none"/>
            <path d="M88 122 Q100 132 112 122" stroke="#0f172a" stroke-width="2.5" fill="none"/>
            <!-- Little Potted Plant -->
            <polygon points="145,165 173,165 168,192 150,192" fill="#b45309" stroke="#0f172a" stroke-width="2"/>
            <path d="M159 165 L159 145 M159 152 Q147 144 145 152 M159 148 Q171 140 173 148" stroke="#15803d" stroke-width="3" fill="none"/>
          </svg>`,

        dopamina: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <rect width="200" height="200" fill="#cbd5e1"/>
            <!-- Office/Shop Counter -->
            <rect x="0" y="168" width="200" height="32" fill="#64748b" stroke="#0f172a" stroke-width="2"/>
            <!-- Blue Work Polo -->
            <path d="M40 170 C48 138, 145 138, 152 170 Z" fill="#1d4ed8" stroke="#0f172a" stroke-width="3"/>
            <rect x="112" y="152" width="16" height="10" rx="2" fill="#fff" stroke="#0f172a" stroke-width="1.5"/>
            <!-- Head -->
            <path d="M68 88 C66 54, 130 54, 128 88 C129 118, 115 140, 98 140 C81 140, 67 118, 68 88 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
            <!-- Blue Cap -->
            <path d="M66 72 C66 44, 130 44, 130 72 Z" fill="#1e40af" stroke="#0f172a" stroke-width="3"/>
            <path d="M95 70 L146 74 L142 80 L95 76 Z" fill="#1d4ed8" stroke="#0f172a" stroke-width="2.5"/>
            <!-- Enthusiastic Eyes & Big Grin -->
            <circle cx="86" cy="92" r="3.5" fill="#0f172a"/>
            <circle cx="112" cy="92" r="3.5" fill="#0f172a"/>
            <path d="M99 92 L97 107 L103 108" stroke="#0f172a" stroke-width="2" fill="none"/>
            <path d="M85 118 Q99 133 113 118 Z" fill="#fff" stroke="#0f172a" stroke-width="2"/>
            <!-- Hot Coffee Cup -->
            <polygon points="148,132 176,132 172,168 152,168" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
            <rect x="146" y="127" width="32" height="6" rx="2" fill="#334155" stroke="#0f172a" stroke-width="2"/>
            <rect x="150" y="144" width="24" height="12" fill="#92400e"/>
          </svg>`,

        boleto: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <rect width="200" height="200" fill="#86efac"/>
            <rect x="0" y="0" width="200" height="115" fill="#bae6fd"/>
            <!-- Suburban House Silhouette -->
            <polygon points="15,115 45,85 75,115" fill="#d97706" stroke="#0f172a" stroke-width="2"/>
            <rect x="22" y="115" width="46" height="30" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/>
            <!-- Blue Polo Shirt -->
            <path d="M42 200 C50 150, 150 150, 158 200 Z" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
            <!-- Boomer Head with Gray Buzzcut -->
            <path d="M68 88 C66 50, 134 50, 132 88 C133 122, 118 145, 100 145 C82 145, 67 122, 68 88 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
            <path d="M68 74 C70 48, 130 48, 132 74 C120 64, 80 64, 68 74 Z" fill="#94a3b8" stroke="#0f172a" stroke-width="2"/>
            <!-- Cool Black Sunglasses -->
            <rect x="74" y="84" width="23" height="14" rx="4" fill="#09090b"/>
            <rect x="103" y="84" width="23" height="14" rx="4" fill="#09090b"/>
            <line x1="97" y1="88" x2="103" y2="88" stroke="#09090b" stroke-width="3"/>
            <!-- Smirk -->
            <path d="M100 98 L98 112 L104 113" stroke="#0f172a" stroke-width="2" fill="none"/>
            <path d="M88 126 Q102 131 114 123" stroke="#0f172a" stroke-width="2.5" fill="none"/>
            <!-- White Energy Can -->
            <rect x="148" y="138" width="18" height="36" rx="3" fill="#f1f5f9" stroke="#0f172a" stroke-width="2"/>
            <path d="M154 146 L157 164 L160 146" stroke="#10b981" stroke-width="2.5" fill="none"/>
          </svg>`,

        academia: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <rect width="200" height="200" fill="#334155"/>
            <!-- Barbell Rack Background -->
            <line x1="15" y1="95" x2="185" y2="95" stroke="#94a3b8" stroke-width="5"/>
            <rect x="20" y="72" width="12" height="46" rx="2" fill="#0f172a"/>
            <rect x="168" y="72" width="12" height="46" rx="2" fill="#0f172a"/>
            <!-- Huge Muscular Shoulders & Black Tank Top -->
            <path d="M18 200 C18 145, 55 135, 75 142 L125 142 C145 135, 182 145, 182 200 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
            <path d="M58 142 L74 200 L126 200 L142 142 L124 142 L100 162 L76 142 Z" fill="#09090b" stroke="#0f172a" stroke-width="2.5"/>
            <!-- Head -->
            <path d="M72 86 C70 52, 130 52, 128 86 C129 116, 116 138, 100 138 C84 138, 71 116, 72 86 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
            <!-- Over-ear Gym Headphones -->
            <path d="M68 85 C66 44, 134 44, 132 85" stroke="#1e293b" stroke-width="6" fill="none"/>
            <rect x="61" y="75" width="12" height="24" rx="5" fill="#0f172a" stroke="#64748b" stroke-width="2"/>
            <rect x="127" y="75" width="12" height="24" rx="5" fill="#0f172a" stroke="#64748b" stroke-width="2"/>
            <!-- Confident Face -->
            <circle cx="88" cy="88" r="3.2" fill="#0f172a"/>
            <circle cx="113" cy="88" r="3.2" fill="#0f172a"/>
            <path d="M100 88 L98 103 L104 104" stroke="#0f172a" stroke-width="2" fill="none"/>
            <path d="M89 118 Q100 125 111 118" stroke="#0f172a" stroke-width="2.5" fill="none"/>
          </svg>`,

        erudito: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <rect width="200" height="200" fill="#1e1b4b"/>
            <!-- Muscular Body -->
            <path d="M22 200 C22 145, 58 135, 76 142 L124 142 C142 135, 178 145, 178 200 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
            <path d="M60 142 L75 200 L125 200 L140 142 L100 160 Z" fill="#18181b"/>
            <!-- Head & Headphones -->
            <path d="M72 82 C70 50, 130 50, 128 82 C129 112, 116 134, 100 134 C84 134, 71 112, 72 82 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
            <path d="M68 82 C66 42, 134 42, 132 82" stroke="#312e81" stroke-width="6" fill="none"/>
            <rect x="61" y="72" width="11" height="22" rx="5" fill="#0f172a"/>
            <rect x="128" y="72" width="11" height="22" rx="5" fill="#0f172a"/>
            <circle cx="88" cy="84" r="3" fill="#0f172a"/><circle cx="113" cy="84" r="3" fill="#0f172a"/>
            <path d="M89 114 Q100 121 111 114" stroke="#0f172a" stroke-width="2.5" fill="none"/>
            <!-- Stack of Heavy Books Held in Front -->
            <rect x="62" y="156" width="76" height="12" rx="2" fill="#ef4444" stroke="#0f172a" stroke-width="2"/>
            <rect x="65" y="168" width="72" height="12" rx="2" fill="#3b82f6" stroke="#0f172a" stroke-width="2"/>
            <rect x="60" y="180" width="80" height="12" rx="2" fill="#10b981" stroke="#0f172a" stroke-width="2"/>
          </svg>`,

        oraculo: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <rect width="200" height="200" fill="#451a03"/>
            <!-- Bookshelf Background -->
            <g fill="#78350f" stroke="#292524" stroke-width="2">
              <rect x="8" y="15" width="38" height="175"/><rect x="154" y="15" width="38" height="175"/>
            </g>
            <!-- GIANT EXPANDED BRAIN -->
            <path d="M40 92 C25 45, 70 15, 100 22 C130 15, 175 45, 160 92 C164 114, 142 126, 125 122 C110 128, 90 128, 75 122 C58 126, 36 114, 40 92 Z" fill="#fbcfe8" stroke="#831843" stroke-width="3"/>
            <!-- Brain Sulci / Folds -->
            <path d="M100 24 L100 112 M65 50 Q82 65 72 82 M135 50 Q118 65 128 82 M55 88 Q75 95 85 85 M145 88 Q125 95 115 85" stroke="#be185d" stroke-width="2.5" fill="none"/>
            <!-- Wojak Face Beneath Giant Brain -->
            <path d="M74 116 C74 148, 86 164, 100 164 C114 164, 126 148, 126 116" fill="#fff1f2" stroke="#0f172a" stroke-width="2.5"/>
            <circle cx="88" cy="128" r="3" fill="#0f172a"/><circle cx="112" cy="128" r="3" fill="#0f172a"/>
            <path d="M90 148 Q100 153 110 148" stroke="#0f172a" stroke-width="2" fill="none"/>
            <!-- Open Book -->
            <polygon points="62,175 100,182 138,175 138,196 100,200 62,196" fill="#fef3c7" stroke="#0f172a" stroke-width="2"/>
          </svg>`,

        chad: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <defs>
              <radialGradient id="bgChad" cx="50%" cy="45%" r="65%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="100%" stop-color="#ca8a04"/>
              </radialGradient>
            </defs>
            <rect width="200" height="200" fill="url(#bgChad)"/>
            <!-- Golden Pedestal -->
            <rect x="42" y="172" width="116" height="28" rx="4" fill="#eab308" stroke="#713f12" stroke-width="3"/>
            <!-- Black Shirt Bust -->
            <path d="M54 172 C62 146, 138 146, 146 172 Z" fill="#18181b" stroke="#000" stroke-width="3"/>
            <!-- Nordic Gamer / Yes Chad Profile Facing Right -->
            <path d="M74 62 C85 45, 124 46, 132 70 L142 94 L132 98 L135 112 L126 118 L124 138 L94 146 L76 126 Z" fill="#fff7ed" stroke="#0f172a" stroke-width="3"/>
            <!-- Chiseled Blonde Hair -->
            <path d="M70 78 C66 44, 118 36, 134 62 C122 58, 98 62, 92 78 L86 98 L72 92 Z" fill="#fde047" stroke="#713f12" stroke-width="2.5"/>
            <!-- Epic Golden Beard & Mustache -->
            <path d="M90 106 C105 102, 128 106, 136 112 C136 134, 118 148, 96 144 C86 138, 84 120, 90 106 Z" fill="#eab308" stroke="#713f12" stroke-width="2.5"/>
            <!-- Piercing Blue Eye -->
            <ellipse cx="118" cy="80" rx="5" ry="3.5" fill="#fff" stroke="#0f172a" stroke-width="1.8"/>
            <circle cx="120" cy="80" r="2.2" fill="#0284c7"/>
            <path d="M110 73 L127 75" stroke="#713f12" stroke-width="3"/>
          </svg>`,

        cripto: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <rect width="200" height="200" fill="#064e3b"/>
            <!-- Rising Green Stonks Chart -->
            <g opacity="0.45">
              <rect x="20" y="120" width="16" height="60" fill="#10b981"/>
              <rect x="48" y="95" width="16" height="85" fill="#10b981"/>
              <rect x="138" y="65" width="16" height="115" fill="#34d399"/>
              <rect x="166" y="35" width="16" height="145" fill="#6ee7b7"/>
              <polyline points="15,135 65,98 110,112 175,28" fill="none" stroke="#fde047" stroke-width="5"/>
            </g>
            <!-- Sharp Suit & Gold Tie -->
            <path d="M36 200 C46 146, 154 146, 164 200 Z" fill="#18181b" stroke="#000" stroke-width="3"/>
            <polygon points="92,150 108,150 104,195 96,195" fill="#fbbf24"/>
            <!-- Sculpted Bogdanoff/Tycoon Face -->
            <path d="M68 86 C66 50, 134 50, 132 86 C136 106, 126 122, 118 128 L108 148 L92 148 L82 128 C74 122, 64 106, 68 86 Z" fill="#fed7aa" stroke="#0f172a" stroke-width="3"/>
            <!-- Wavy Brown Executive Hair -->
            <path d="M64 78 C60 36, 140 36, 136 78 C122 58, 78 58, 64 78 Z" fill="#78350f" stroke="#0f172a" stroke-width="2.5"/>
            <!-- Glowing Laser Eyes -->
            <ellipse cx="86" cy="88" rx="7" ry="4" fill="#fef08a"/>
            <ellipse cx="114" cy="88" rx="7" ry="4" fill="#fef08a"/>
            <circle cx="86" cy="88" r="5" fill="#ffffff" opacity="0.9"/>
            <circle cx="114" cy="88" r="5" fill="#ffffff" opacity="0.9"/>
            <!-- Knowing Smirk -->
            <path d="M86 122 Q100 132 114 120" stroke="#0f172a" stroke-width="2.5" fill="none"/>
          </svg>`,

        monge: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <defs>
              <radialGradient id="bgVoid" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stop-color="#3b0764"/>
                <stop offset="100%" stop-color="#090b10"/>
              </radialGradient>
            </defs>
            <rect width="200" height="200" fill="url(#bgVoid)"/>
            <!-- Floating Energy Rings -->
            <ellipse cx="100" cy="40" rx="28" ry="7" fill="none" stroke="#e9d5ff" stroke-width="2" opacity="0.8"/>
            <ellipse cx="100" cy="145" rx="68" ry="16" fill="none" stroke="#c084fc" stroke-width="2" opacity="0.65"/>
            <ellipse cx="100" cy="162" rx="52" ry="12" fill="none" stroke="#a855f7" stroke-width="1.5" opacity="0.5"/>
            <!-- Levitating Lotus Pose Luminous Body -->
            <path d="M52 152 C52 120, 74 114, 100 114 C126 114, 148 120, 148 152 C135 164, 65 164, 52 152 Z" fill="#f3e8ff" stroke="#d8b4fe" stroke-width="2"/>
            <!-- Serene Glowing Head -->
            <circle cx="100" cy="84" r="24" fill="#faf5ff" stroke="#e9d5ff" stroke-width="2.5"/>
            <!-- Glowing White Eyes -->
            <ellipse cx="92" cy="82" rx="4.5" ry="2.5" fill="#ffffff"/>
            <ellipse cx="108" cy="82" rx="4.5" ry="2.5" fill="#ffffff"/>
            <path d="M93 96 Q100 100 107 96" stroke="#9333ea" stroke-width="2" fill="none"/>
          </svg>`,

        singularidade: `
          <svg viewBox="0 0 200 200" class="w-full h-full">
            <defs>
              <radialGradient id="bgSing" cx="50%" cy="45%" r="70%">
                <stop offset="0%" stop-color="#fef08a"/>
                <stop offset="35%" stop-color="#ec4899"/>
                <stop offset="70%" stop-color="#4f46e5"/>
                <stop offset="100%" stop-color="#020617"/>
              </radialGradient>
            </defs>
            <rect width="200" height="200" fill="url(#bgSing)"/>
            <!-- Matrix / Binary Cosmic Streams -->
            <g fill="#38bdf8" font-family="monospace" font-size="9" opacity="0.55">
              <text x="155" y="30">10110</text><text x="162" y="55">01101</text>
              <text x="152" y="80">11001</text><text x="160" y="110">10101</text>
              <text x="155" y="140">01011</text><text x="162" y="170">11110</text>
            </g>
            <!-- Cosmic Aura Rays -->
            <g stroke="#ffffff" stroke-width="1.5" opacity="0.45">
              <line x1="100" y1="88" x2="10" y2="20"/><line x1="100" y1="88" x2="185" y2="20"/>
              <line x1="100" y1="88" x2="5" y2="110"/><line x1="100" y1="88" x2="195" y2="110"/>
            </g>
            <!-- Ascended Celestial Muscular Torso -->
            <path d="M32 200 C36 146, 68 134, 100 134 C132 134, 164 146, 168 200 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/>
            <path d="M72 162 Q100 174 128 162 M100 144 L100 198" stroke="#7dd3fc" stroke-width="2" fill="none"/>
            <!-- Transcendent Head -->
            <path d="M74 88 C72 56, 128 56, 126 88 C127 114, 115 134, 100 134 C85 134, 73 114, 74 88 Z" fill="#f0f9ff" stroke="#38bdf8" stroke-width="2.5"/>
            <!-- Exposed Galactic Cosmic Brain -->
            <path d="M74 64 C72 40, 128 40, 126 64 C115 68, 85 68, 74 64 Z" fill="#d946ef" stroke="#fdf4ff" stroke-width="2"/>
            <circle cx="92" cy="52" r="2" fill="#fff"/><circle cx="108" cy="54" r="2.5" fill="#fef08a"/><circle cx="100" cy="48" r="1.5" fill="#38bdf8"/>
            <!-- Omniscient Eyes -->
            <ellipse cx="88" cy="88" rx="5" ry="3" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>
            <ellipse cx="112" cy="88" rx="5" ry="3" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>
            <path d="M90 114 Q100 120 110 114" stroke="#0284c7" stroke-width="2.2" fill="none"/>
          </svg>`
      };

      return svgs[archetypeId] || svgs.chorume;
    }

    /* =========================================================================
       2. SOUND ENGINE (Web Audio API - Zero External URLs)
       ========================================================================= */
    class SoundEngine {
      constructor() {
        this.ctx = null;
        this.muted = false;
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
        this.playTone(520, 'triangle', 0.07, 0.08);
      }

      playTaskComplete(isCrit = false) {
        if (isCrit) {
          this.playTone(587.33, 'triangle', 0.14, 0.15, 0);
          this.playTone(880.00, 'triangle', 0.16, 0.16, 0.08);
          this.playTone(1174.66, 'sine', 0.28, 0.18, 0.16);
        } else {
          this.playTone(523.25, 'sine', 0.12, 0.12, 0);
          this.playTone(783.99, 'triangle', 0.22, 0.14, 0.08);
        }
      }

      playLevelUp() {
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((n, idx) => {
          this.playTone(n, 'triangle', 0.28, 0.16, idx * 0.09);
        });
      }

      playPurchase() {
        this.playTone(987.77, 'sine', 0.1, 0.12, 0);
        this.playTone(1318.51, 'sine', 0.2, 0.14, 0.08);
      }
    }

    const sfx = new SoundEngine();

    /* =========================================================================
       3. XP CURVE (MULTI-YEAR EXPONENTIAL PROGRESSION) & GAME DATA
       ========================================================================= */
    // Reaching Level 100 takes ~2,100,000+ XP (literal years of daily real-life discipline)
    function getXPRequiredForLevel(level) {
      return Math.floor(150 * Math.pow(level, 1.85));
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

    /* Realistic Fake Rivals spanning from Level 1 to Level 108 */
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
      {
        id: 'xp_potion',
        name: 'Poção de Dopamina Pura',
        desc: 'Dobra TODO o XP ganho nas próximas 1 hora (+100% XP).',
        cost: 120,
        icon: '🧪',
        type: 'buff'
      },
      {
        id: 'streak_shield',
        name: 'Escudo de Ofensiva',
        desc: 'Protege seu Streak automaticamente caso você esqueça 1 dia.',
        cost: 250,
        icon: '🛡️',
        type: 'shield'
      },
      {
        id: 'boss_bomb',
        name: 'Granada Anti-Procrastinação',
        desc: 'Causa 500 de dano instantâneo no Chefe da Semana!',
        cost: 180,
        icon: '💣',
        type: 'bomb'
      },
      {
        id: 'mystery_box',
        name: 'Caixa Misteriosa do Wojak',
        desc: 'Prêmio aleatório: pode vir de 50 a 600 $WOJAK Coins ou XP bônus!',
        cost: 150,
        icon: '🎁',
        type: 'lootbox'
      }
    ];

    const ACHIEVEMENTS_LIST = [
      { id: 'first_blood', title: 'Primeiro Passo', desc: 'Conclua sua primeira missão real.', icon: '🌱', check: (s) => s.stats.tasksDone >= 1 },
      { id: 'streak_3',    title: 'Saindo do Chorume', desc: 'Alcance uma ofensiva de 3 dias seguidos.', icon: '🔥', check: (s) => s.bestStreak >= 3 },
      { id: 'streak_7',    title: 'Semana Impecável', desc: 'Mantenha 7 dias seguidos de disciplina.', icon: '⚡', check: (s) => s.bestStreak >= 7 },
      { id: 'tasks_25',    title: 'Operário Focado', desc: 'Complete 25 missões no total.', icon: '🛠️', check: (s) => s.stats.tasksDone >= 25 },
      { id: 'crit_5',      title: 'Sortudo da Dopamina', desc: 'Acerte 5 Críticos de Dopamina.', icon: '💥', check: (s) => s.stats.crits >= 5 },
      { id: 'boss_1',      title: 'Caçador de Procrastinação', desc: 'Derrote seu primeiro Chefe Semanal.', icon: '👹', check: (s) => s.stats.bosses >= 1 },
      { id: 'lvl_11',      title: 'Nostálgico de Madrugada', desc: 'Alcance o Nível 11 na Escalada.', icon: '🌧️', check: (s) => s.level >= 11 },
      { id: 'lvl_51',      title: 'Elite da Academia', desc: 'Alcance o Nível 51 na Escalada.', icon: '💪', check: (s) => s.level >= 51 },
      { id: 'lvl_71',      title: 'Soberano da Mandíbula', desc: 'Alcance o lendário Nível 71.', icon: '🗿', check: (s) => s.level >= 71 }
    ];

    /* =========================================================================
       4. APPLICATION STATE & PERSISTENCE (localStorage)
       ========================================================================= */
    const STORAGE_KEY = 'wojak_grande_escalada_v1';

    function getTodayDateStr() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    const DEFAULT_STATE = {
      username: 'Guerreiro_Anon',
      level: 1,
      xp: 0,
      totalXp: 0,
      coins: 100,
      streak: 1,
      bestStreak: 1,
      shields: 0,
      lastActiveDate: getTodayDateStr(),
      completedTodayCount: 0,
      doubleXpUntil: 0,
      soundMuted: false,
      attributes: {
        shape: 0,
        intelecto: 0,
        grind: 0,
        aura: 0
      },
      boss: {
        name: 'O Procrastinador Supremo',
        emoji: '🦥',
        hp: 1000,
        maxHp: 1000,
        tier: 1
      },
      stats: {
        tasksDone: 0,
        crits: 0,
        bosses: 0
      },
      activityLog: {},
      tasks: [
        {
          id: 't1',
          title: 'Beber 2 litros de água e sair do quarto para ver o sol',
          category: 'aura',
          difficulty: 'facil',
          type: 'diaria',
          completed: false,
          subtasks: [
            { text: 'Tomar 500ml ao acordar', done: false },
            { text: '10 minutos de luz solar natural', done: false }
          ]
        },
        {
          id: 't2',
          title: 'Treinar pesado na academia ou fazer 45min de cardio',
          category: 'shape',
          difficulty: 'media',
          type: 'diaria',
          completed: false,
          subtasks: []
        },
        {
          id: 't3',
          title: 'Estudar / Ler por 1 hora sem olhar o celular',
          category: 'intelecto',
          difficulty: 'media',
          type: 'diaria',
          completed: false,
          subtasks: []
        },
        {
          id: 't4',
          title: 'Organizar finanças e quitar pendências importantes',
          category: 'grind',
          difficulty: 'dificil',
          type: 'unica',
          completed: false,
          subtasks: []
        }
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

    /* Check Daily Reset for Recurring Habits & Streak Maintenance */
    function checkDailyRollover() {
      const today = getTodayDateStr();
      if (state.lastActiveDate !== today) {
        const lastDate = new Date(state.lastActiveDate + 'T00:00:00');
        const currDate = new Date(today + 'T00:00:00');
        const diffDays = Math.round((currDate - lastDate) / (1000 * 60 * 60 * 24));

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

        // Reset daily tasks
        state.tasks.forEach(t => {
          if (t.type === 'diaria') {
            t.completed = false;
            if (t.subtasks) t.subtasks.forEach(st => st.done = false);
          }
        });

        state.completedTodayCount = 0;
        state.lastActiveDate = today;
        saveState();
      }
    }

    /* =========================================================================
       5. CORE GAMIFICATION LOGIC (XP, CRITS, LEVEL UP, BOSS, RIVALS)
       ========================================================================= */
    function getStreakBonusMultiplier() {
      // +10% per streak day, capped at +100% (2.0x)
      const bonusPercent = Math.min(state.streak * 10, 100);
      return 1 + bonusPercent / 100;
    }

    function isDoubleXpActive() {
      return state.doubleXpUntil > Date.now();
    }

    function grantProgress({ baseXp, baseCoins, category = null, bossDamage = 0, eventX = null, eventY = null }) {
      // Variable Reward Psychology: 22% chance of Dopamine Critical Hit (2x XP & Coins!)
      const isCrit = Math.random() < 0.22;
      const critMult = isCrit ? 2 : 1;
      const streakMult = getStreakBonusMultiplier();
      const potionMult = isDoubleXpActive() ? 2 : 1;

      const finalXp = Math.round(baseXp * streakMult * potionMult * critMult);
      const finalCoins = Math.round(baseCoins * critMult);

      state.xp += finalXp;
      state.totalXp += finalXp;
      state.coins += finalCoins;

      if (isCrit) {
        state.stats.crits += 1;
        launchConfetti(35);
      }

      if (category && state.attributes[category] !== undefined) {
        state.attributes[category] += finalXp;
      }

      // Floating dopamine text
      spawnFloatingText(
        `+${finalXp} XP  +${finalCoins} 🪙${isCrit ? ' ⚡CRÍTICO!' : ''}`,
        eventX,
        eventY,
        isCrit ? '#f472b6' : '#38bdf8'
      );

      // Damage Weekly Boss
      if (bossDamage > 0) {
        const finalDmg = bossDamage * critMult;
        state.boss.hp = Math.max(0, state.boss.hp - finalDmg);
        if (state.boss.hp === 0) {
          defeatWeeklyBoss();
        }
      }

      // Check Level Ups (can level up multiple times if huge XP)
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
        sfx.playLevelUp();
        launchConfetti(90);
        openLevelUpModal(state.level, levelBonusCoins);
      } else {
        sfx.playTaskComplete(isCrit);
      }

      saveState();
      renderAll();
    }

    function defeatWeeklyBoss() {
      state.stats.bosses += 1;
      const rewardCoins = 350 + state.boss.tier * 50;
      state.coins += rewardCoins;
      showToast(`👹 CHEFE DERROTADO! Você ganhou +${rewardCoins} $WOJAK Coins!`, 'success');
      launchConfetti(70);

      const bosses = [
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

    /* Compute Dynamic Rivals List sorted by Total XP */
    function getFullLeaderboard() {
      // Simulate subtle daily growth for fake rivals based on day of year so they feel alive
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

      const userEntry = {
        id: 'user',
        name: state.username,
        level: state.level,
        quote: 'Subindo na Grande Escalada todos os dias!',
        isUser: true,
        totalXp: state.totalXp,
        archetype: getArchetypeForLevel(state.level)
      };

      const combined = [...rivals, userEntry].sort((a, b) => b.totalXp - a.totalXp);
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

      const title = titleEl.value.trim();
      if (!title) return;

      const newTask = {
        id: 'task_' + Date.now(),
        title,
        category: catEl.value,
        difficulty: diffEl.value,
        type: typeEl.value,
        completed: false,
        subtasks: []
      };

      state.tasks.unshift(newTask);
      titleEl.value = '';
      sfx.playClick();
      saveState();
      renderTasks();
      showToast('⚔️ Nova missão adicionada ao quadro!', 'info');
    }

    function toggleTaskComplete(taskId, event) {
      const task = state.tasks.find(t => t.id === taskId);
      if (!task) return;

      if (task.completed) {
        // Allow unchecking without exploiting XP
        task.completed = false;
        sfx.playClick();
        saveState();
        renderTasks();
        return;
      }

      task.completed = true;
      state.stats.tasksDone += 1;
      state.completedTodayCount += 1;

      const today = getTodayDateStr();
      state.activityLog[today] = (state.activityLog[today] || 0) + 1;

      const diff = DIFFICULTY_CONFIG[task.difficulty] || DIFFICULTY_CONFIG.media;
      const rect = event?.currentTarget?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = rect ? rect.top : window.innerHeight / 2;

      // Check previous rank to notify if user overtook a rival!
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
          btn.className = 'filter-btn px-3 py-1.5 rounded-xl text-xs font-bold transition bg-indigo-600 text-white';
        } else {
          btn.className = 'filter-btn px-3 py-1.5 rounded-xl text-xs font-bold transition bg-slate-800/80 text-slate-300 hover:bg-slate-700';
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
        showToast('❌ $WOJAK Coins insuficientes! Conclua mais missões.', 'error');
        return;
      }

      state.coins -= item.cost;
      sfx.playPurchase();

      if (item.type === 'buff') {
        state.doubleXpUntil = Math.max(Date.now(), state.doubleXpUntil) + 60 * 60 * 1000;
        showToast('🧪 Poção ativada! Dobro de XP por 1 hora!', 'success');
      } else if (item.type === 'shield') {
        state.shields += 1;
        showToast(`🛡️ Escudo adquirido! Você agora possui ${state.shields} escudo(s).`, 'success');
      } else if (item.type === 'bomb') {
        state.boss.hp = Math.max(0, state.boss.hp - 500);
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

      state.customRewards.unshift({
        id: 'cr_' + Date.now(),
        title,
        cost
      });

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
       8. INTEGRATED POMODORO FOCUS TIMER
       ========================================================================= */
    let pomodoroSeconds = 25 * 60;
    let pomodoroInterval = null;

    function updatePomodoroDisplay() {
      const mins = String(Math.floor(pomodoroSeconds / 60)).padStart(2, '0');
      const secs = String(pomodoroSeconds % 60).padStart(2, '0');
      document.getElementById('pomodoro-display').textContent = `${mins}:${secs}`;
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
      } else {
        btn.textContent = '⏸ Pausar';
        status.textContent = '🔥 Modo Foco ativo! Não abra redes sociais...';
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
            grantProgress({ baseXp: 120, baseCoins: 60, category: 'intelecto', bossDamage: 200 });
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
       9. RENDERING FUNCTIONS (UI SYNC)
       ========================================================================= */
    function renderAll() {
      renderHeaderAndCharacter();
      renderTasks();
      renderEscaladaGallery();
      renderRanking();
      renderShop();
      renderStats();
    }

    function renderHeaderAndCharacter() {
      const arch = getArchetypeForLevel(state.level);
      const neededXp = getXPRequiredForLevel(state.level);
      const pct = Math.min(100, Math.round((state.xp / neededXp) * 100));

      // Header pills & mini avatar
      document.getElementById('header-mini-avatar').innerHTML = getWojakSVG(arch.id);
      document.getElementById('header-rank-subtitle').textContent = `Nível ${state.level} • ${arch.name}`;
      document.getElementById('header-streak').textContent = state.streak;
      document.getElementById('header-coins').textContent = state.coins.toLocaleString('pt-BR');
      document.getElementById('sound-toggle-btn').textContent = sfx.muted ? '🔇' : '🔊';

      // Daily Loss Aversion Alert
      const alertBanner = document.getElementById('daily-alert-banner');
      if (state.completedTodayCount === 0) {
        alertBanner.classList.remove('hidden');
        document.getElementById('alert-streak-days').textContent = state.streak;
      } else {
        alertBanner.classList.add('hidden');
      }

      // Character Card
      const card = document.getElementById('character-card');
      card.className = `glass-card rounded-3xl p-5 border-2 transition-all duration-500 relative overflow-hidden ${arch.auraClass}`;

      document.getElementById('char-league-badge').textContent = arch.league;
      document.getElementById('char-username-display').textContent = state.username;
      document.getElementById('main-wojak-avatar').innerHTML = getWojakSVG(arch.id);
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
      if (state.level >= 100) {
        titleEl.classList.add('text-cosmic');
      } else {
        titleEl.classList.remove('text-cosmic');
      }

      document.getElementById('char-archetype-quote').textContent = arch.quote;
      document.getElementById('xp-current-text').textContent = state.xp.toLocaleString('pt-BR');
      document.getElementById('xp-needed-text').textContent = neededXp.toLocaleString('pt-BR');
      document.getElementById('xp-progress-bar').style.width = `${pct}%`;

      const bonusPct = Math.min(state.streak * 10, 100);
      document.getElementById('streak-bonus-label').textContent = `+${bonusPct}% XP${isDoubleXpActive() ? ' (2x POÇÃO!)' : ''}`;
      document.getElementById('total-xp-label').textContent = `${state.totalXp.toLocaleString('pt-BR')} XP`;

      // Attributes
      ['shape', 'intelecto', 'grind', 'aura'].forEach(attr => {
        const rawXp = state.attributes[attr] || 0;
        const attrLvl = Math.floor(Math.sqrt(rawXp / 80)) + 1;
        const currBase = Math.pow(attrLvl - 1, 2) * 80;
        const nextBase = Math.pow(attrLvl, 2) * 80;
        const attrPct = Math.min(100, Math.max(8, Math.round(((rawXp - currBase) / (nextBase - currBase)) * 100)));
        document.getElementById(`attr-${attr}-lvl`).textContent = `Nv. ${attrLvl}`;
        document.getElementById(`attr-${attr}-bar`).style.width = `${attrPct}%`;
      });

      // Weekly Boss
      document.getElementById('boss-emoji').textContent = state.boss.emoji;
      document.getElementById('boss-name').textContent = state.boss.name;
      document.getElementById('boss-hp-current').textContent = state.boss.hp.toLocaleString('pt-BR');
      document.getElementById('boss-hp-max').textContent = state.boss.maxHp.toLocaleString('pt-BR');
      const bossPct = Math.round((state.boss.hp / state.boss.maxHp) * 100);
      document.getElementById('boss-hp-bar').style.width = `${bossPct}%`;

      // Next Rival Widget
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
              <!-- Checkbox Button -->
              <button
                onclick="toggleTaskComplete('${task.id}', event)"
                class="w-7 h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition mt-0.5 sm:mt-0 ${
                  task.completed
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-black'
                    : 'border-slate-600 hover:border-indigo-400 bg-slate-950 text-transparent'
                }"
              >
                ✓
              </button>

              <!-- Task Info -->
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
              </div>
            </div>

            <!-- Delete Button -->
            <button
              onclick="deleteTask('${task.id}')"
              title="Excluir missão"
              class="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition opacity-70 sm:opacity-0 group-hover:opacity-100 shrink-0"
            >
              🗑️
            </button>
          </div>
        `;
      }).join('');
    }

    function renderEscaladaGallery() {
      const grid = document.getElementById('archetypes-grid');
      grid.innerHTML = ARCHETYPES.map(arch => {
        const unlocked = state.level >= arch.minLevel;
        const isCurrent = state.level >= arch.minLevel && state.level <= arch.maxLevel;

        return `
          <div class="glass-card rounded-3xl p-4 border-2 transition-all flex flex-col justify-between ${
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

              <h3 class="font-display font-black text-base text-white uppercase leading-tight">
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

      if (currentLeagueFilter === 'proximos') {
        const uIdx = list.findIndex(p => p.isUser);
        const start = Math.max(0, uIdx - 4);
        const end = Math.min(list.length, uIdx + 5);
        list = list.slice(start, end);
      } else if (currentLeagueFilter === 'elite') {
        list = list.filter(p => p.level >= 70 || p.isUser);
      }

      tbody.innerHTML = list.map(entry => {
        const medal = entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`;
        return `
          <tr class="${
            entry.isUser
              ? 'bg-indigo-600/20 border-l-4 border-l-indigo-400 font-bold'
              : 'hover:bg-slate-900/60'
          } transition">
            <td class="py-3.5 px-4 font-display font-black text-sm ${entry.rank <= 3 ? 'text-amber-400 text-base' : 'text-slate-400'}">
              ${medal}
            </td>
            <td class="py-3.5 px-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-xl overflow-hidden bg-slate-950 border border-slate-700 shrink-0">
                  ${getWojakSVG(entry.archetype.id)}
                </div>
                <div>
                  <div class="flex items-center gap-1.5">
                    <span class="text-white font-bold text-xs sm:text-sm">${escapeHTML(entry.name)}</span>
                    ${entry.isUser ? '<span class="px-1.5 py-0.5 rounded bg-indigo-500 text-[10px] font-black text-white">VOCÊ</span>' : ''}
                  </div>
                  <p class="text-[11px] text-slate-400 italic line-clamp-1">${escapeHTML(entry.quote)}</p>
                </div>
              </div>
            </td>
            <td class="py-3.5 px-4 hidden md:table-cell text-xs text-slate-300 font-semibold">
              ${entry.archetype.name}
            </td>
            <td class="py-3.5 px-4">
              <span class="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-extrabold text-indigo-300">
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
    }

    function renderShop() {
      // System Items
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
          >
            Comprar • ${item.cost} 🪙
          </button>
        </div>
      `).join('');

      // Custom Real-Life Rewards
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
          >
            Resgatar • ${r.cost} 🪙
          </button>
        </div>
      `).join('');
    }

    function renderStats() {
      document.getElementById('stat-tasks-done').textContent = state.stats.tasksDone;
      document.getElementById('stat-best-streak').textContent = `${state.bestStreak} dia${state.bestStreak > 1 ? 's' : ''}`;
      document.getElementById('stat-crits').textContent = state.stats.crits;
      document.getElementById('stat-bosses').textContent = state.stats.bosses;

      // 28-Day Heatmap
      const heatmap = document.getElementById('heatmap-grid');
      const cells = [];
      for (let i = 27; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const count = state.activityLog[key] || 0;
        let colorClass = 'bg-slate-800/80 border-slate-700/50';
        if (count >= 5) colorClass = 'bg-emerald-400 border-emerald-300 shadow-sm shadow-emerald-400/50';
        else if (count >= 3) colorClass = 'bg-indigo-500 border-indigo-400';
        else if (count >= 1) colorClass = 'bg-indigo-900 border-indigo-700';

        cells.push(`
          <div title="${key}: ${count} missões concluídas" class="aspect-square rounded-lg border ${colorClass} flex items-center justify-center text-[10px] font-bold text-white/80">
            ${d.getDate()}
          </div>
        `);
      }
      heatmap.innerHTML = cells.join('');

      // Achievements
      const achGrid = document.getElementById('achievements-grid');
      achGrid.innerHTML = ACHIEVEMENTS_LIST.map(ach => {
        const unlocked = ach.check(state);
        return `
          <div class="p-4 rounded-2xl border flex items-center gap-3.5 ${
            unlocked
              ? 'bg-amber-500/10 border-amber-500/40'
              : 'bg-slate-900/50 border-slate-800 opacity-50'
          }">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
              unlocked ? 'bg-amber-500/20' : 'bg-slate-800 grayscale'
            }">
              ${ach.icon}
            </div>
            <div>
              <h4 class="font-bold text-sm text-white">${ach.title}</h4>
              <p class="text-xs text-slate-400 mt-0.5">${ach.desc}</p>
            </div>
          </div>
        `;
      }).join('');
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
      if (tabId === 'ranking') renderRanking();
      if (tabId === 'loja') renderShop();
      if (tabId === 'stats') renderStats();
    }

    function toggleSound() {
      sfx.muted = !sfx.muted;
      state.soundMuted = sfx.muted;
      saveState();
      renderHeaderAndCharacter();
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
      setTimeout(() => el.remove(), 1200);
    }

    function openLevelUpModal(newLevel, coinsBonus) {
      const arch = getArchetypeForLevel(newLevel);
      document.getElementById('levelup-new-lvl').textContent = newLevel;
      document.getElementById('levelup-archetype-name').textContent = arch.name;
      document.getElementById('levelup-message').textContent = arch.quote;
      document.getElementById('levelup-coins-bonus').textContent = coinsBonus;
      document.getElementById('levelup-avatar-box').innerHTML = getWojakSVG(arch.id);

      const modal = document.getElementById('levelup-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeLevelUpModal() {
      const modal = document.getElementById('levelup-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function openSettingsModal() {
      document.getElementById('settings-username-input').value = state.username;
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
      if (val) {
        state.username = val;
        saveState();
        renderAll();
        closeSettingsModal();
        showToast('✅ Apelido atualizado com sucesso!', 'success');
      }
    }

    function simulateJumpToLevel(targetLvl) {
      state.level = targetLvl;
      state.xp = 0;
      state.totalXp = getTotalXPAtLevelStart(targetLvl) + 10;
      state.coins += 250;
      saveState();
      renderAll();
      closeSettingsModal();
      sfx.playLevelUp();
      launchConfetti(60);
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
          vx: (Math.random() - 0.5) * 14,
          vy: (Math.random() - 0.85) * 14,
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
        p.vy += 0.35; // gravity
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

    /* Active Buff Countdown Ticker */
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

    /* Boot Application */
    window.onload = function () {
      sfx.muted = !!state.soundMuted;
      checkDailyRollover();
      switchTab('dashboard');
      renderAll();
      animateParticles();
    };
