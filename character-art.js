/* character-art.js — arte vetorial dos 20 arquétipos (usada quando não há imagem WebP em img/).
   Os efeitos crescem com o nível: anéis, órbitas, estrelas, auréola e arco-íris. */
(function () {
  'use strict';
  const INK = '#0f172a';

  /* ---------- 20 arquétipos em SVG procedural ---------- */
  Object.keys(ARCHETYPE_IMAGES).forEach((k) => { ARCHETYPE_IMAGES[k] = 'img/' + k + '.webp'; }); // WebP; se faltar, cai no SVG

  const E = {
    dot: (c = INK) => `<circle cx="86" cy="96" r="6.5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="114" cy="96" r="6.5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="87" cy="97" r="2.8" fill="${c}"/><circle cx="113" cy="97" r="2.8" fill="${c}"/>`,
    tired: () => E.dot() + `<path d="M77 105Q86 111 95 105M105 105Q114 111 123 105" stroke="#52525b" stroke-width="2.5" fill="none"/><path d="M76 86L94 90M124 86L106 90" stroke="${INK}" stroke-width="2.5"/>`,
    closed: () => `<path d="M78 96Q86 90 94 96M106 96Q114 90 122 96" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    wide: (c = '#0284c7') => `<circle cx="86" cy="94" r="9" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="114" cy="94" r="9" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="86" cy="94" r="4.5" fill="${c}"/><circle cx="114" cy="94" r="4.5" fill="${c}"/>`,
    glasses: (c = '#06b6d4') => E.dot() + `<rect x="74" y="86" width="24" height="16" rx="4" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="3"/><rect x="102" y="86" width="24" height="16" rx="4" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="3"/><path d="M98 93h4" stroke="${c}" stroke-width="3"/>`,
    shades: () => `<rect x="72" y="86" width="27" height="16" rx="5" fill="#09090b"/><rect x="101" y="86" width="27" height="16" rx="5" fill="#09090b"/><path d="M99 92h2" stroke="#09090b" stroke-width="3"/><path d="M77 90h8" stroke="#fff" stroke-width="2" opacity=".5"/>`
  };
  const M = {
    flat: '<path d="M88 130H112" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>',
    frown: '<path d="M87 134Q100 124 113 134" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round"/>',
    smile: '<path d="M87 126Q100 138 113 126" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round"/>',
    grin: '<path d="M85 124Q100 144 115 124Z" fill="#fff" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>',
    smirk: '<path d="M88 130Q102 132 114 123" stroke="#0f172a" stroke-width="3" fill="none" stroke-linecap="round"/>'
  };

  const S = {
    chorume: { bg: ['#3f3f46', '#09090b'], body: '#3f3f46', skin: '#8b8b94', eyes: E.tired(), mouth: M.frown,
      back: '<path d="M30 30V60M170 20V52M60 14V36" stroke="#52525b" stroke-width="3" opacity=".5"/>',
      top: '<rect x="128" y="134" width="26" height="40" rx="4" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/><circle cx="141" cy="154" r="22" fill="#38bdf8" opacity=".2"/>' },
    cafe: { bg: ['#44403c', '#1c1917'], body: '#57534e', skin: '#d6d3d1', eyes: E.tired(), mouth: M.flat,
      top: '<rect x="126" y="136" width="30" height="34" rx="5" fill="#fef3c7" stroke="#0f172a" stroke-width="2.5"/><path d="M156 146q13 2 0 16" fill="none" stroke="#fef3c7" stroke-width="4"/><path d="M135 128q5-8 0-15M147 128q5-8 0-15" stroke="#fafaf9" stroke-width="2.5" fill="none" opacity=".7"/>' },
    madrugada: { bg: ['#1e293b', '#0b1220'], body: '#18181b', skin: '#e2e8f0', eyes: E.dot(), mouth: M.flat,
      back: '<g stroke="#38bdf8" stroke-width="1.6" opacity=".45"><path d="M20 20l-8 26M60 8l-8 26M110 14l-8 26M160 10l-8 26M185 50l-8 26M30 80l-8 26"/></g>',
      top: '<path d="M62 92C60 44 140 44 138 92" fill="none" stroke="#38bdf8" stroke-width="6"/><rect x="54" y="80" width="13" height="26" rx="5" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/><rect x="133" y="80" width="13" height="26" rx="5" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>' },
    amanhecer: { bg: ['#1e3a8a', '#fcd34d'], body: '#1e293b', skin: '#f1f5f9', eyes: E.dot(), mouth: M.smile,
      back: '<circle cx="100" cy="150" r="46" fill="#fef08a"/><g stroke="#fde047" stroke-width="3" opacity=".7"><path d="M100 90V70M60 104L46 90M140 104L154 90M40 140H20M160 140H180"/></g>' },
    rotina: { bg: ['#312e81', '#1e1b4b'], body: '#4338ca', skin: '#f8fafc', eyes: E.dot(), mouth: M.smile,
      top: '<rect x="140" y="116" width="22" height="54" rx="7" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/><rect x="145" y="108" width="12" height="9" rx="2" fill="#0284c7"/><rect x="26" y="126" width="38" height="46" rx="4" fill="#f8fafc" stroke="#0f172a" stroke-width="2.5"/><path d="M33 140l4 4 7-8M33 156l4 4 7-8M50 141h9M50 157h9" stroke="#22c55e" stroke-width="2.5" fill="none"/>' },
    sol: { bg: ['#7dd3fc', '#86efac'], body: '#38bdf8', skin: '#fff1f2', eyes: E.dot(), mouth: M.grin,
      back: '<circle cx="36" cy="36" r="24" fill="#fde047"/><g stroke="#fde047" stroke-width="3"><path d="M36 2v10M36 60v10M2 36h10M60 36h10"/></g>',
      top: '<g fill="#fde047"><circle cx="68" cy="176" r="5"/><circle cx="132" cy="180" r="5"/><circle cx="100" cy="190" r="5"/></g><g fill="#f43f5e"><circle cx="84" cy="170" r="4"/><circle cx="118" cy="172" r="4"/></g>' },
    zen: { bg: ['#065f46', '#022c22'], body: '#047857', skin: '#ecfdf5', eyes: E.closed(), mouth: M.smile,
      back: '<circle cx="100" cy="96" r="68" fill="#10b981" opacity=".2"/><path d="M20 190Q30 120 52 100M180 190Q170 120 148 100" stroke="#34d399" stroke-width="4" fill="none"/><path d="M34 150q10-4 14 4M30 134q10-4 14 4M170 150q-10-4-14 4M174 134q-10-4-14 4" stroke="#34d399" stroke-width="3" fill="none"/>' },
    dopamina: { bg: ['#94a3b8', '#475569'], body: '#1d4ed8', skin: '#f8fafc', eyes: E.dot(), mouth: M.grin,
      top: '<path d="M64 76C64 38 136 38 136 76Z" fill="#facc15" stroke="#0f172a" stroke-width="3"/><rect x="58" y="74" width="84" height="10" rx="5" fill="#eab308" stroke="#0f172a" stroke-width="2.5"/><path d="M100 40V74" stroke="#ca8a04" stroke-width="3"/>' },
    engenheiro: { bg: ['#0e7490', '#083344'], body: '#0f172a', skin: '#f8fafc', eyes: E.glasses('#22d3ee'), mouth: M.flat,
      back: '<g stroke="#22d3ee" stroke-width="2" opacity=".55" fill="none"><path d="M12 36H64M12 50H40M136 28H188M148 42H188M12 150H44M160 160H188"/><rect x="152" y="60" width="30" height="20" rx="2"/></g>' },
    boleto: { bg: ['#7dd3fc', '#86efac'], body: '#1e3a8a', skin: '#f8fafc', eyes: E.shades(), mouth: M.smirk,
      top: '<rect x="132" y="140" width="22" height="34" rx="4" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.5"/><rect x="132" y="150" width="22" height="11" fill="#22c55e"/><path d="M60 156l-6 20h18Z" fill="#fff" opacity=".9"/>' },
    academia: { bg: ['#475569', '#0f172a'], body: '#f8fafc', skin: '#f8fafc', wide: 1, eyes: E.dot(), mouth: M.flat,
      top: '<path d="M60 150L74 200H126L140 150L122 150L100 168L78 150Z" fill="#0f172a"/><g><rect x="24" y="170" width="52" height="7" fill="#94a3b8"/><rect x="18" y="158" width="11" height="31" rx="2" fill="#0f172a" stroke="#475569" stroke-width="2"/><rect x="71" y="158" width="11" height="31" rx="2" fill="#0f172a" stroke="#475569" stroke-width="2"/></g>' },
    estoico: { bg: ['#44403c', '#1c1917'], body: '#e7e5e4', skin: '#f5f5f4', wide: 1, eyes: E.dot(), mouth: M.flat,
      top: '<path d="M70 108Q100 160 130 108L124 138Q100 156 76 138Z" fill="#d6d3d1" stroke="#0f172a" stroke-width="2.5"/><path d="M40 176l30-14M160 180l-24-20" stroke="#a8a29e" stroke-width="2.5"/>' },
    erudito: { bg: ['#4c1d95', '#1e1b4b'], body: '#f8fafc', skin: '#f8fafc', wide: 1, eyes: E.dot(), mouth: M.smirk,
      top: '<path d="M54 68L100 46L146 68L100 86Z" fill="#18181b" stroke="#0f172a" stroke-width="2"/><path d="M146 68v22" stroke="#facc15" stroke-width="3"/><rect x="58" y="164" width="84" height="12" rx="2" fill="#ef4444"/><rect x="62" y="176" width="78" height="12" rx="2" fill="#3b82f6"/>' },
    oraculo: { bg: ['#831843', '#2e1065'], body: '#6b21a8', skin: '#fbcfe8', eyes: E.wide('#ec4899'), mouth: M.flat,
      back: '<circle cx="100" cy="96" r="72" fill="#f472b6" opacity=".18"/>',
      top: '<path d="M54 100C46 36 154 36 146 100C136 66 64 66 54 100Z" fill="#581c87" stroke="#0f172a" stroke-width="2.5"/><ellipse cx="100" cy="70" rx="10" ry="5.5" fill="#fff" stroke="#0f172a" stroke-width="2"/><circle cx="100" cy="70" r="3" fill="#ec4899"/>' },
    chad: { bg: ['#facc15', '#a16207'], body: '#18181b', skin: '#fff7ed', wide: 1, eyes: E.shades(), mouth: M.smirk,
      top: '<path d="M72 118L86 148M128 118L114 148" stroke="#ca8a04" stroke-width="3.5" opacity=".7"/><path d="M70 80C66 44 118 38 134 62C120 58 98 62 92 78Z" fill="#fde047" stroke="#a16207" stroke-width="2"/>' },
    imperador: { bg: ['#713f12', '#422006'], body: '#fefce8', skin: '#fffbeb', wide: 1, eyes: E.dot('#713f12'), mouth: M.smirk,
      top: '<path d="M44 150L156 198" stroke="#dc2626" stroke-width="16"/><path d="M64 72Q46 94 68 114M136 72Q154 94 132 114" stroke="#65a30d" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M66 66Q100 46 134 66" stroke="#facc15" stroke-width="6" fill="none"/>' },
    cripto: { bg: ['#065f46', '#022c22'], body: '#18181b', skin: '#fed7aa', eyes: E.glasses('#fde047'), mouth: M.grin,
      back: '<g fill="#22c55e" opacity=".75"><rect x="14" y="120" width="9" height="36"/><rect x="32" y="100" width="9" height="40"/><rect x="152" y="70" width="9" height="46"/><rect x="170" y="48" width="9" height="52"/></g><polyline points="12,150 60,110 110,124 188,30" fill="none" stroke="#fde047" stroke-width="4"/>',
      top: '<circle cx="146" cy="168" r="14" fill="#eab308" stroke="#713f12" stroke-width="2.5"/><text x="146" y="173" font-size="14" font-weight="900" text-anchor="middle" fill="#422006">₿</text>' },
    arquiteto: { bg: ['#312e81', '#020617'], body: '#312e81', skin: '#ede9fe', eyes: E.glasses('#a78bfa'), mouth: M.flat,
      back: '<g fill="#22c55e" font-size="10" font-family="monospace" opacity=".5"><text x="14" y="30">01101</text><text x="14" y="60">1001</text><text x="150" y="40">0110</text><text x="156" y="76">10011</text><text x="20" y="170">0101</text><text x="150" y="170">1101</text></g>' },
    monge: { bg: ['#581c87', '#2e1065'], body: '#f3e8ff', skin: '#faf5ff', wide: 1, eyes: E.closed(), mouth: M.smile,
      back: '<circle cx="100" cy="92" r="72" fill="#c084fc" opacity=".22"/>',
      top: '<ellipse cx="100" cy="186" rx="76" ry="14" fill="none" stroke="#c084fc" stroke-width="2.5"/><path d="M60 180Q80 160 100 180Q120 160 140 180" fill="#e9d5ff" stroke="#a855f7" stroke-width="2"/>' },
    singularidade: { bg: ['#ec4899', '#020617'], body: '#e0f2fe', skin: '#f0f9ff', wide: 1, eyes: E.wide('#0284c7'), mouth: M.smile,
      back: '<circle cx="100" cy="100" r="86" fill="url(#rb)" opacity=".5"/><defs><linearGradient id="rb"><stop offset="0" stop-color="#f43f5e"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>',
      top: '<path d="M68 62L72 36L86 50L100 30L114 50L128 36L132 62Z" fill="#facc15" stroke="#713f12" stroke-width="2.5"/><circle cx="100" cy="46" r="4" fill="#ec4899"/>' }
  };

  // Efeitos que crescem com o tier do arquétipo
  function tierFx(idx, col) {
    let o = '';
    if (idx >= 4) o += `<circle cx="100" cy="100" r="92" fill="none" stroke="${col}" stroke-width="2" opacity=".35"/>`;
    if (idx >= 8) o += `<circle cx="100" cy="100" r="80" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="5 6" opacity=".6"><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="24s" repeatCount="indefinite"/></circle>`;
    if (idx >= 12) o += `<g fill="${col}"><circle cx="30" cy="50" r="2"><animate attributeName="opacity" values="1;.1;1" dur="2.2s" repeatCount="indefinite"/></circle><circle cx="172" cy="38" r="2.5"><animate attributeName="opacity" values=".2;1;.2" dur="3s" repeatCount="indefinite"/></circle><circle cx="180" cy="120" r="1.8"><animate attributeName="opacity" values="1;.2;1" dur="1.8s" repeatCount="indefinite"/></circle></g>`;
    if (idx >= 16) o += `<ellipse cx="100" cy="28" rx="36" ry="9" fill="none" stroke="${col}" stroke-width="3" opacity=".9"><animate attributeName="ry" values="9;11;9" dur="3s" repeatCount="indefinite"/></ellipse>`;
    if (idx >= 19) o += `<circle cx="100" cy="100" r="96" fill="none" stroke="url(#rb)" stroke-width="4"><animateTransform attributeName="transform" type="rotate" from="0 100 100" to="-360 100 100" dur="10s" repeatCount="indefinite"/></circle>`;
    return o;
  }

  window.getFallbackSVG = function (id) {
    const s = S[id] || S.chorume;
    const idx = Math.max(0, ARCHETYPES.findIndex((a) => a.id === id));
    const col = ARCHETYPES[idx].color;
    const body = s.wide ? 'M14 200C16 146 54 140 100 144C146 140 184 146 186 200Z' : 'M34 200C42 152 70 146 100 150C130 146 158 152 166 200Z';
    return `<svg viewBox="0 0 200 200" class="w-full h-full" role="img" aria-label="${ARCHETYPES[idx].name}">
<defs><radialGradient id="bg-${id}" cx="50%" cy="38%" r="80%"><stop offset="0" stop-color="${s.bg[0]}"/><stop offset="1" stop-color="${s.bg[1]}"/></radialGradient><linearGradient id="rb"><stop offset="0" stop-color="#f43f5e"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#38bdf8"/></linearGradient></defs>
<rect width="200" height="200" fill="url(#bg-${id})"/>${s.back || ''}${tierFx(idx, col)}
<path d="${body}" fill="${s.body}" stroke="${INK}" stroke-width="3"/>
<path d="M66 92C62 50 138 50 134 92C136 126 118 150 100 150C82 150 64 126 66 92Z" fill="${s.skin}" stroke="${INK}" stroke-width="3"/>
<path d="M72 70Q100 58 128 70" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
${s.eyes}${s.mouth}${s.top || ''}</svg>`;
  };
})();
