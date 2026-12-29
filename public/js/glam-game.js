/* ============================================================================
   saimahartistry — Interactive Fashion Show: Makeup & Care Studio ("Play")
   Modular Client Engine · Works seamlessly on Mobile Touch & Desktop
   ============================================================================ */
(function initGlamStudio() {
  const root = document.getElementById('glam-studio-app');
  if (!root) return;

  const SKIN_TONES = [
    { id: 'porcelain', name: 'Porcelain',    sub: 'Cool Ivory',    base: '#F7D7C4', shade: '#E5B9A1', neck: '#ECC4AE' },
    { id: 'ivory',     name: 'Warm Ivory',   sub: 'Neutral Fair',  base: '#F0C5A8', shade: '#DBA685', neck: '#E3B292' },
    { id: 'wheat',     name: 'Golden Wheat', sub: 'Warm Medium',   base: '#DFAA82', shade: '#C68B61', neck: '#D29870' },
    { id: 'honey',     name: 'Honey Glow',   sub: 'Golden Tan',    base: '#C98E63', shade: '#AC7046', neck: '#BA7E53' },
    { id: 'almond',    name: 'Rich Almond',  sub: 'Warm Deep',     base: '#A66B46', shade: '#88502E', neck: '#955C39' },
    { id: 'espresso',  name: 'Deep Espresso',sub: 'Radiant Rich',  base: '#7B4930', shade: '#5D331E', neck: '#6C3D26' }
  ];

  const LIPSTICKS = [
    { id: 'natural',    name: 'Natural',        sub: 'Bare Balm',     color: '#C97B74', gloss: 0.25 },
    { id: 'crimson',    name: 'Bridal Crimson', sub: 'Velvet Matte',  color: '#A81C32', gloss: 0.55 },
    { id: 'rosenude',   name: 'Rose Nude',      sub: 'Satin Soft',    color: '#C77872', gloss: 0.45 },
    { id: 'terracotta', name: 'Terracotta',     sub: 'Spiced Matte',  color: '#B5523D', gloss: 0.30 },
    { id: 'berry',      name: 'Berry Wine',     sub: 'Evening Plum',  color: '#731C3E', gloss: 0.50 },
    { id: 'peach',      name: 'Peach Gloss',    sub: 'Glass Shine',   color: '#DE7F6A', gloss: 0.72 },
    { id: 'mauve',      name: 'Mauve Velvet',   sub: 'Dusty Rose',    color: '#9C5A6D', gloss: 0.35 }
  ];

  const EYESHADOWS = [
    { id: 'none',       name: 'Bare Lid',       sub: 'Clean Prep',    color: '#3A3230', opacity: 0,    isClear: true },
    { id: 'champagne',  name: 'Champagne Gold', sub: 'Bridal Shimmer',color: '#D9A760', opacity: 0.55 },
    { id: 'emerald',    name: 'Emerald Smokey', sub: 'Royal Jewel',   color: '#1F6B5B', opacity: 0.62 },
    { id: 'rosequartz', name: 'Rose Quartz',    sub: 'Soft Glam',     color: '#D47B86', opacity: 0.52 },
    { id: 'bronze',     name: 'Bronze Shimmer', sub: 'Cocktail Glow', color: '#8C5230', opacity: 0.58 },
    { id: 'plum',       name: 'Plum Velvet',    sub: 'Reception Luxe',color: '#6B3459', opacity: 0.58 }
  ];

  const BLUSHES = [
    { id: 'none',  name: 'None',        sub: 'Natural Skin',  color: '#3A3230', opacity: 0,    isClear: true },
    { id: 'peach', name: 'Soft Peach',  sub: 'Dewy Flush',    color: '#E88B72', opacity: 0.36 },
    { id: 'rose',  name: 'Rose Petal',  sub: 'Bridal Pink',   color: '#DF6E7E', opacity: 0.36 },
    { id: 'terra', name: 'Sunlit Clay', sub: 'Sculpted Warm', color: '#C46850', opacity: 0.34 },
    { id: 'berry', name: 'Berry Flush', sub: 'Evening Glow',  color: '#AD486B', opacity: 0.32 }
  ];

  const LINERS = [
    { id: 'natural', name: 'Soft Lash',    sub: 'Tightline',     swatch: '#3B2D2A' },
    { id: 'wing',    name: 'Classic Wing', sub: 'Feline Flick',  swatch: '#141010' },
    { id: 'kohl',    name: 'Bold Kohl',    sub: 'Smudged Kajal', swatch: '#0B090A' },
    { id: 'gold',    name: 'Gold Shimmer', sub: 'Metallic Line', swatch: '#E6C392' }
  ];

  const JEWELS = [
    { id: 'none',    name: 'Minimal',               sub: 'Bare Forehead', swatch: '#2E2A29' },
    { id: 'red',     name: 'Red Bindi',             sub: 'Classic Kumkum',swatch: '#B91C1C' },
    { id: 'diamond', name: 'Diamond Bindi',         sub: 'Crystal Spark', swatch: '#F9F6F2' },
    { id: 'emerald', name: 'Emerald Drop',          sub: 'Jewel Accent',  swatch: '#10B981' },
    { id: 'bridal',  name: 'Maang Tikka + Jhumkas', sub: 'Full Couture',  swatch: '#E6C392' }
  ];

  const HAIRSTYLES = [
    { id: 'mogra-bun', name: 'Mogra Bridal Bun', sub: 'Fresh Jasmine' },
    { id: 'waves',     name: 'Hollywood Waves',  sub: 'Glam Volume' },
    { id: 'braid',     name: 'Floral Braid',     sub: 'Pearl Pins' },
    { id: 'chignon',   name: 'Sleek Chignon',    sub: 'Gold Pin' },
    { id: 'half-up',   name: 'Regal Half-Up',    sub: 'Soft Curls' },
    { id: 'ponytail',  name: 'Glam Ponytail',    sub: 'Runway Lift' }
  ];

  const HAIR_COLORS = [
    { id: 'jet',       name: 'Jet Black',   main: '#1B1618', hi: '#3A3134' },
    { id: 'espresso',  name: 'Espresso',    main: '#332018', hi: '#593B2C' },
    { id: 'chestnut',  name: 'Chestnut',    main: '#593221', hi: '#87533B' },
    { id: 'auburn',    name: 'Auburn Rose', main: '#6E2A2A', hi: '#A34848' },
    { id: 'champagne', name: 'Caramel',     main: '#7D5A3C', hi: '#B88D63' }
  ];

  const DRESSES = [
    { id: 'crimson-lehenga', name: 'Crimson Bridal Lehenga', sub: 'Zari Couture',  main: '#9E1B32', trim: '#E6C392', drape: '#7D1226' },
    { id: 'emerald-gown',    name: 'Midnight Emerald Gown',  sub: 'Velvet Silk',   main: '#0E473C', trim: '#E6C392', drape: '#092F28' },
    { id: 'champagne-saree', name: 'Champagne Gold Saree',   sub: 'Tissue Drape',  main: '#D6B384', trim: '#FFF3DC', drape: '#B8905E' },
    { id: 'rose-anarkali',   name: 'Rosewater Anarkali',     sub: 'Soft Organza',  main: '#CE8189', trim: '#F6DFC7', drape: '#AD616A' },
    { id: 'ivory-sharara',   name: 'Ivory Pearl Sharara',    sub: 'Daytime Luxe',  main: '#EFE5DA', trim: '#C99E6B', drape: '#D8C7B6' },
    { id: 'wine-reception',  name: 'Velvet Wine Gown',       sub: 'Cocktail Glam', main: '#541A33', trim: '#E6C392', drape: '#3B1023' }
  ];

  const TREATS = [
    { id: 'chai',     emoji: '☕', name: 'Masala Chai',    hunger: 25, thirst: 45, line: 'Mmm, warm Masala Chai! Ready for glam ✨' },
    { id: 'macaron',  emoji: '🍓', name: 'Berry Macaron',  hunger: 40, thirst: 10, line: 'So sweet & light! My energy is back 💖' },
    { id: 'ladoo',    emoji: '🍬', name: 'Rose Ladoo',     hunger: 45, thirst: 5,  line: 'Delicious Rose Ladoo! Let’s slay the runway!' },
    { id: 'smoothie', emoji: '🥭', name: 'Mango Smoothie', hunger: 30, thirst: 45, line: 'Fresh Bengaluru mango glow! Feeling radiant 🌟' },
    { id: 'coffee',   emoji: '🧋', name: 'Filter Coffee',  hunger: 20, thirst: 50, line: 'South Indian boost! Bring out the brushes 💄' }
  ];

  const state = {
    tab: 'cafe',
    makeupSubTab: 'lips',
    hunger: 28,
    thirst: 32,
    skin: SKIN_TONES[2],
    glow: false,
    lip: LIPSTICKS[0],
    shadow: EYESHADOWS[0],
    blush: BLUSHES[0],
    liner: LINERS[0],
    jewel: JEWELS[0],
    hair: HAIRSTYLES[1],
    hairColor: HAIR_COLORS[0],
    dress: DRESSES[0],
    runwayMode: false,
    speech: 'I’m feeling hungry before my bridal glam! Give me a snack or drink first 🍓☕'
  };

  function isHungry() {
    return state.hunger < 35 || state.thirst < 35;
  }

  function spawnSparkles(symbol = '✨', count = 6) {
    const stage = document.getElementById('glam-stage-box');
    if (!stage) return;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'glam-float-fx';
      el.textContent = symbol;
      el.style.left = (22 + Math.random() * 56) + '%';
      el.style.top = (25 + Math.random() * 45) + '%';
      el.style.animationDelay = (i * 0.06) + 's';
      stage.appendChild(el);
      setTimeout(() => el.remove(), 1150);
    }
  }

  function spendEnergy(amount = 5) {
    state.hunger = Math.max(12, state.hunger - amount);
    state.thirst = Math.max(14, state.thirst - Math.round(amount * 0.8));
    if (isHungry()) {
      state.speech = 'My tummy is rumbling! Give me a quick chai or snack in Café ☕🍓';
    }
  }

  function requireFed() {
    if (isHungry()) {
      state.tab = 'cafe';
      state.speech = 'Wait! I’m too hungry for makeup right now — feed me a treat first 🍓☕';
      const box = document.getElementById('glam-stage-box');
      if (box) {
        box.classList.remove('glam-shake');
        void box.offsetWidth;
        box.classList.add('glam-shake');
      }
      renderControls();
      updateBarsAndSpeech();
      return false;
    }
    return true;
  }

  function computeGlamScore() {
    let score = 58;
    if (!isHungry()) score += 12;
    if (state.glow) score += 6;
    if (state.lip.id !== 'natural') score += 6;
    if (state.shadow.id !== 'none') score += 6;
    if (state.blush.id !== 'none') score += 4;
    if (state.liner.id !== 'natural') score += 4;
    if (state.jewel.id !== 'none') score += 4;
    return Math.min(100, score);
  }

  function renderHairBack() {
    const c = state.hairColor.main;
    const h = state.hairColor.hi;
    switch (state.hair.id) {
      case 'mogra-bun':
        return `
          <ellipse cx="160" cy="84" rx="46" ry="38" fill="${c}" />
          <ellipse cx="160" cy="74" rx="34" ry="22" fill="${h}" opacity="0.35" />
          <path d="M118 82 Q160 112 202 82" fill="none" stroke="#FFF9F0" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 12" />
          <path d="M124 88 Q160 116 196 88" fill="none" stroke="#F8E7D3" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 11" />`;
      case 'waves':
        return `
          <path d="M100 118 C82 162, 86 226, 98 278 C114 286, 126 270, 124 236 L196 236 C194 270, 206 286, 222 278 C234 226, 238 162, 220 118 C210 74, 110 74, 100 118 Z" fill="${c}" />
          <path d="M102 152 Q92 184 104 214 Q112 238 102 264" fill="none" stroke="${h}" stroke-width="5" stroke-linecap="round" opacity="0.45" />
          <path d="M218 152 Q228 184 216 214 Q208 238 218 264" fill="none" stroke="${h}" stroke-width="5" stroke-linecap="round" opacity="0.45" />`;
      case 'braid':
        return `
          <ellipse cx="160" cy="116" rx="60" ry="48" fill="${c}" />
          <g transform="translate(198,175)">
            <ellipse cx="4" cy="12" rx="14" ry="11" fill="${c}" />
            <ellipse cx="6" cy="30" rx="13" ry="11" fill="${c}" />
            <ellipse cx="5" cy="48" rx="12" ry="10" fill="${c}" />
            <ellipse cx="3" cy="66" rx="10" ry="9" fill="${c}" />
            <ellipse cx="2" cy="82" rx="8" ry="8" fill="${c}" />
            <circle cx="4" cy="16" r="3.5" fill="#F9E5D8" />
            <circle cx="5" cy="36" r="3.5" fill="#E6C392" />
            <circle cx="4" cy="56" r="3.5" fill="#F9E5D8" />
            <circle cx="2" cy="74" r="3" fill="#E6C392" />
          </g>`;
      case 'chignon':
        return `
          <ellipse cx="160" cy="116" rx="58" ry="46" fill="${c}" />
          <ellipse cx="160" cy="168" rx="34" ry="20" fill="${c}" />
          <path d="M134 166 Q160 156 186 166" fill="none" stroke="#E6C392" stroke-width="2.5" />`;
      case 'half-up':
        return `
          <path d="M98 118 C84 176, 84 240, 102 284 L218 284 C236 240, 236 176, 222 118 C210 72, 110 72, 98 118 Z" fill="${c}" />
          <ellipse cx="160" cy="82" rx="34" ry="20" fill="${c}" />
          <path d="M132 84 Q160 72 188 84" fill="none" stroke="#E6C392" stroke-width="3" stroke-linecap="round" />`;
      case 'ponytail':
        return `
          <path d="M160 72 C206 72, 234 114, 228 188 C224 226, 206 254, 198 264 C202 216, 194 172, 160 132 Z" fill="${c}" />
          <path d="M174 88 C206 104, 218 144, 214 198" fill="none" stroke="${h}" stroke-width="5" stroke-linecap="round" opacity="0.45" />
          <ellipse cx="160" cy="114" rx="56" ry="44" fill="${c}" />`;
    }
    return '';
  }

  function renderHairFront() {
    const c = state.hairColor.main;
    const h = state.hairColor.hi;
    return `
      <path d="M104 134 C104 86, 134 72, 160 74 C186 72, 216 86, 216 134 C206 108, 184 96, 160 94 C136 96, 114 108, 104 134 Z" fill="${c}" />
      <path d="M116 96 Q138 82 158 88" fill="none" stroke="${h}" stroke-width="3.5" stroke-linecap="round" opacity="0.4" />
      <path d="M164 88 Q184 82 204 96" fill="none" stroke="${h}" stroke-width="3.5" stroke-linecap="round" opacity="0.4" />`;
  }

  function renderJewels() {
    const j = state.jewel.id;
    if (j === 'red') return `<circle cx="160" cy="128" r="3.6" fill="#B91C1C" />`;
    if (j === 'diamond') return `<polygon points="160,122 164,128 160,134 156,128" fill="#FFFDFB" stroke="#E6C392" stroke-width="1" />`;
    if (j === 'emerald') return `<path d="M160 121 C164 126, 164 132, 160 135 C156 132, 156 126, 160 121 Z" fill="#10B981" stroke="#E6C392" stroke-width="1.2" />`;
    if (j === 'bridal') {
      return `
        <line x1="160" y1="84" x2="160" y2="117" stroke="#E6C392" stroke-width="2" />
        <circle cx="160" cy="122" r="6.5" fill="#E6C392" />
        <circle cx="160" cy="122" r="3.4" fill="#9E1B32" />
        <circle cx="160" cy="133" r="2.2" fill="#FFF9F0" />
        <g fill="#E6C392">
          <circle cx="107" cy="170" r="4.5" />
          <path d="M100 175 Q107 190 114 175 Z" />
          <circle cx="213" cy="170" r="4.5" />
          <path d="M206 175 Q213 190 220 175 Z" />
        </g>`;
    }
    return '';
  }

  function renderLiner() {
    const l = state.liner.id;
    if (l === 'wing') {
      return `
        <path d="M124 148 Q137 141 149 148" fill="none" stroke="#181214" stroke-width="2.8" stroke-linecap="round" />
        <path d="M124 148 L116 143" stroke="#181214" stroke-width="2.4" stroke-linecap="round" />
        <path d="M171 148 Q183 141 196 148" fill="none" stroke="#181214" stroke-width="2.8" stroke-linecap="round" />
        <path d="M196 148 L204 143" stroke="#181214" stroke-width="2.4" stroke-linecap="round" />`;
    }
    if (l === 'kohl') {
      return `
        <ellipse cx="137" cy="149" rx="13" ry="6.2" fill="none" stroke="#110D0F" stroke-width="2.8" />
        <ellipse cx="183" cy="149" rx="13" ry="6.2" fill="none" stroke="#110D0F" stroke-width="2.8" />`;
    }
    if (l === 'gold') {
      return `
        <path d="M124 147 Q137 140 149 147" fill="none" stroke="#E6C392" stroke-width="3" stroke-linecap="round" />
        <path d="M124 147 L117 142" stroke="#E6C392" stroke-width="2.2" stroke-linecap="round" />
        <path d="M171 147 Q183 140 196 147" fill="none" stroke="#E6C392" stroke-width="3" stroke-linecap="round" />
        <path d="M196 147 L203 142" stroke="#E6C392" stroke-width="2.2" stroke-linecap="round" />`;
    }
    return `
      <path d="M126 148 Q137 143 148 148" fill="none" stroke="#2A1E1E" stroke-width="1.8" stroke-linecap="round" />
      <path d="M172 148 Q183 143 194 148" fill="none" stroke="#2A1E1E" stroke-width="1.8" stroke-linecap="round" />`;
  }

  function renderMouth() {
    const c = state.lip.color;
    const g = state.lip.gloss;
    if (isHungry()) {
      return `
        <path d="M148 191 Q160 185 172 191 Q160 196 148 191 Z" fill="${c}" />
        <path d="M153 190 Q160 188 167 190" fill="none" stroke="#FFFFFF" stroke-width="1.3" opacity="${g}" stroke-linecap="round" />`;
    }
    return `
      <path d="M144 187 Q152 183 160 186 Q168 183 176 187 Q160 199 144 187 Z" fill="${c}" />
      <path d="M148 188 Q160 193 172 188" fill="none" stroke="#FFFDFB" stroke-width="1.5" opacity="0.65" stroke-linecap="round" />
      <ellipse cx="160" cy="192" rx="6" ry="1.8" fill="#FFFFFF" opacity="${g}" />`;
  }

  function renderModelSVG() {
    const s = state.skin;
    const d = state.dress;
    const score = computeGlamScore();
    return `
      <svg viewBox="0 0 320 400" class="w-full h-full max-h-[360px] mx-auto select-none ${state.runwayMode ? 'glam-runway-pose' : ''}" role="img" aria-label="Interactive Fashion Model">
        <defs>
          <radialGradient id="glamGlowBg" cx="50%" cy="38%" r="55%">
            <stop offset="0%" stop-color="${state.runwayMode ? '#E6C392' : 'var(--accent-gold)'}" stop-opacity="${state.runwayMode ? '0.35' : '0.16'}" />
            <stop offset="100%" stop-color="transparent" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="dressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${d.main}" />
            <stop offset="100%" stop-color="${d.drape}" />
          </linearGradient>
        </defs>
        <circle cx="160" cy="175" r="145" fill="url(#glamGlowBg)" />
        ${state.runwayMode ? `
          <polygon points="50,0 130,0 230,400 10,400" fill="#E6C392" opacity="0.09" />
          <polygon points="270,0 190,0 90,400 310,400" fill="#F8E7D3" opacity="0.09" />` : ''}
        ${renderHairBack()}
        <path d="M142 204 L142 240 L178 240 L178 204 Z" fill="${s.neck}" />
        <path d="M84 282 C92 246, 122 234, 160 234 C198 234, 228 246, 236 282 L248 398 L72 398 Z" fill="${s.base}" />
        <path d="M92 276 C110 250, 134 248, 160 264 C186 248, 210 250, 228 276 L256 398 L64 398 Z" fill="url(#dressGrad)" />
        <path d="M112 262 Q160 294 208 262" fill="none" stroke="${d.trim}" stroke-width="3.5" />
        <path d="M104 274 Q160 308 216 274" fill="none" stroke="${d.trim}" stroke-width="1.5" stroke-dasharray="4 6" opacity="0.85" />
        <path d="M98 264 L222 398 L178 398 L82 288 Z" fill="${d.drape}" opacity="0.55" />
        <path d="M98 264 L222 398" fill="none" stroke="${d.trim}" stroke-width="2" opacity="0.85" />
        <path d="M134 236 Q160 258 186 236" fill="none" stroke="#E6C392" stroke-width="3.2" stroke-linecap="round" />
        <circle cx="160" cy="252" r="4.5" fill="${d.main}" stroke="#E6C392" stroke-width="1.5" />
        <circle cx="147" cy="247" r="2.2" fill="#FFF9F0" />
        <circle cx="173" cy="247" r="2.2" fill="#FFF9F0" />
        <ellipse cx="109" cy="158" rx="7" ry="11" fill="${s.shade}" />
        <ellipse cx="211" cy="158" rx="7" ry="11" fill="${s.shade}" />
        <path d="M112 134 C112 96, 208 96, 208 134 C208 184, 186 214, 160 214 C134 214, 112 184, 112 134 Z" fill="${s.base}" />
        ${state.glow ? `
          <ellipse cx="160" cy="116" rx="18" ry="6" fill="#FFFFFF" opacity="0.22" />
          <ellipse cx="129" cy="166" rx="10" ry="4" fill="#FFFFFF" opacity="0.24" />
          <ellipse cx="191" cy="166" rx="10" ry="4" fill="#FFFFFF" opacity="0.24" />
          <ellipse cx="160" cy="171" rx="3" ry="8" fill="#FFFFFF" opacity="0.25" />` : ''}
        <ellipse cx="128" cy="172" rx="15" ry="9" fill="${state.blush.color}" opacity="${state.blush.opacity}" />
        <ellipse cx="192" cy="172" rx="15" ry="9" fill="${state.blush.color}" opacity="${state.blush.opacity}" />
        <ellipse cx="137" cy="145" rx="15" ry="8" fill="${state.shadow.color}" opacity="${state.shadow.opacity}" />
        <ellipse cx="183" cy="145" rx="15" ry="8" fill="${state.shadow.color}" opacity="${state.shadow.opacity}" />
        <path d="M123 136 Q137 130 150 135" fill="none" stroke="#291B18" stroke-width="2.6" stroke-linecap="round" />
        <path d="M170 135 Q183 130 197 136" fill="none" stroke="#291B18" stroke-width="2.6" stroke-linecap="round" />
        <g class="glam-eyes">
          <ellipse cx="137" cy="149" rx="11" ry="5.6" fill="#FFFDFB" />
          <circle cx="137" cy="149" r="4.6" fill="#3B241C" />
          <circle cx="137" cy="149" r="2.3" fill="#120B09" />
          <circle cx="139" cy="147.2" r="1.4" fill="#FFFFFF" />
          <ellipse cx="183" cy="149" rx="11" ry="5.6" fill="#FFFDFB" />
          <circle cx="183" cy="149" r="4.6" fill="#3B241C" />
          <circle cx="183" cy="149" r="2.3" fill="#120B09" />
          <circle cx="185" cy="147.2" r="1.4" fill="#FFFFFF" />
        </g>
        ${renderLiner()}
        <path d="M160 152 L157 171 Q160 175 163 171" fill="none" stroke="${s.shade}" stroke-width="1.8" stroke-linecap="round" />
        ${renderMouth()}
        ${renderHairFront()}
        ${renderJewels()}
        ${state.runwayMode ? `
          <g transform="translate(160, 366)">
            <rect x="-86" y="-18" width="172" height="30" rx="15" fill="rgba(7,20,18,0.9)" stroke="#E6C392" stroke-width="1.2" />
            <text x="0" y="1" text-anchor="middle" fill="#E6C392" font-size="11" font-weight="600" letter-spacing="1.6">RUNWAY SCORE · ${score}/100</text>
          </g>` : ''}
      </svg>`;
  }

  function renderSwatchCards(items, selectedId, dataAttr, colorGetter) {
    return `<div class="glam-swatch-grid">
      ${items.map(it => {
        const active = it.id === selectedId;
        const swatchBg = colorGetter(it);
        return `
          <button type="button" ${dataAttr}="${it.id}" class="glam-swatch-card ${active ? 'is-selected' : ''}">
            <span class="glam-swatch-pan" style="background: ${swatchBg}; ${it.isClear ? 'border-style: dashed;' : ''}"></span>
            <span class="min-w-0">
              <span class="block glam-swatch-name truncate">${it.name}</span>
              ${it.sub ? `<span class="block glam-swatch-sub truncate">${it.sub}</span>` : ''}
            </span>
            ${active ? '<span class="glam-check-badge">✓</span>' : ''}
          </button>`;
      }).join('')}
    </div>`;
  }

  function updateBarsAndSpeech() {
    const hBar = document.getElementById('glam-hunger-bar');
    const tBar = document.getElementById('glam-thirst-bar');
    const hPct = document.getElementById('glam-hunger-pct');
    const tPct = document.getElementById('glam-thirst-pct');
    const bubble = document.getElementById('glam-speech-bubble');
    if (hBar) hBar.style.width = state.hunger + '%';
    if (tBar) tBar.style.width = state.thirst + '%';
    if (hPct) hPct.textContent = state.hunger + '%';
    if (tPct) tPct.textContent = state.thirst + '%';
    if (bubble) bubble.textContent = state.speech;

    const stage = document.getElementById('glam-model-canvas');
    if (stage) stage.innerHTML = renderModelSVG();

    const summary = document.getElementById('glam-look-summary');
    if (summary) {
      summary.innerHTML = `
        <span>Lips: <strong>${state.lip.name}</strong></span>
        <span>Eyes: <strong>${state.shadow.name}</strong></span>
        <span>Hair: <strong>${state.hair.name}</strong></span>
        <span>Outfit: <strong>${state.dress.name}</strong></span>`;
    }
  }

  function renderControls() {
    const tabsEl = document.getElementById('glam-tabs');
    const panelEl = document.getElementById('glam-panel');
    if (!tabsEl || !panelEl) return;

    const tabs = [
      { id: 'cafe',   label: '🍽️ Café',   alert: isHungry() },
      { id: 'skin',   label: '✨ Skin' },
      { id: 'makeup', label: '💄 Makeup' },
      { id: 'hair',   label: '💇‍♀️ Hair' },
      { id: 'dress',  label: '👗 Dress' }
    ];

    tabsEl.className = 'glam-tab-rail';
    tabsEl.innerHTML = tabs.map(t => `
      <button type="button" data-glam-tab="${t.id}" class="glam-tab-btn ${state.tab === t.id ? 'is-active' : ''}">
        <span>${t.label}</span>
        ${t.alert ? '<span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>' : ''}
      </button>
    `).join('');

    tabsEl.querySelectorAll('[data-glam-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.tab = btn.getAttribute('data-glam-tab');
        renderControls();
      });
    });

    if (state.tab === 'cafe') {
      panelEl.innerHTML = `
        <div class="space-y-4">
          <div class="text-xs leading-relaxed" style="color: var(--text-muted);">Serve her a Bengaluru snack or drink to restore Hunger &amp; Hydration before styling:</div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            ${TREATS.map(tr => `
              <button type="button" data-feed="${tr.id}" class="glam-treat-card">
                <span class="text-2xl">${tr.emoji}</span>
                <span class="text-xs font-semibold">${tr.name}</span>
                <span class="text-[11px]" style="color: var(--accent-gold);">+${tr.hunger}% Food · +${tr.thirst}% Drink</span>
              </button>
            `).join('')}
          </div>
        </div>`;

      panelEl.querySelectorAll('[data-feed]').forEach(btn => {
        btn.addEventListener('click', () => {
          const tr = TREATS.find(x => x.id === btn.getAttribute('data-feed'));
          if (!tr) return;
          state.hunger = Math.min(100, state.hunger + tr.hunger);
          state.thirst = Math.min(100, state.thirst + tr.thirst);
          state.speech = tr.line;
          state.runwayMode = false;
          spawnSparkles(tr.emoji, 5);
          spawnSparkles('💖', 4);
          updateBarsAndSpeech();
          renderControls();
        });
      });
      return;
    }

    if (state.tab === 'skin') {
      panelEl.innerHTML = `
        <div class="space-y-5">
          <div>
            <div class="text-[11px] uppercase tracking-[0.16em] mb-3" style="color: var(--text-muted);">Complexion &amp; Undertone</div>
            ${renderSwatchCards(SKIN_TONES, state.skin.id, 'data-skin', it => it.base)}
          </div>
          <div class="flex items-center justify-between gap-4 p-4 rounded-2xl border" style="background: var(--bg-primary); border-color: var(--border-soft);">
            <div>
              <div class="text-xs font-semibold">Glass-Skin Prep &amp; Highlighter</div>
              <div class="text-[11px] mt-0.5" style="color: var(--text-muted);">Adds luminous bridal serum sheen to cheekbones &amp; bridge</div>
            </div>
            <button type="button" id="glam-glow-toggle" class="px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-all" style="background: ${state.glow ? 'var(--accent-gold)' : 'var(--bg-secondary)'}; color: ${state.glow ? '#111010' : 'var(--text-primary)'};">
              ${state.glow ? 'Glow On ✨' : 'Apply Glow'}
            </button>
          </div>
        </div>`;

      panelEl.querySelectorAll('[data-skin]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.skin = SKIN_TONES.find(x => x.id === btn.getAttribute('data-skin')) || state.skin;
          state.speech = `Switched base complexion to ${state.skin.name} ✨`;
          updateBarsAndSpeech();
          renderControls();
        });
      });
      document.getElementById('glam-glow-toggle')?.addEventListener('click', () => {
        if (!requireFed()) return;
        state.glow = !state.glow;
        spendEnergy(4);
        if (state.glow) spawnSparkles('✨', 6);
        updateBarsAndSpeech();
        renderControls();
      });
      return;
    }

    if (state.tab === 'makeup') {
      const subTabs = [
        { id: 'lips',   label: 'Lipstick' },
        { id: 'eyes',   label: 'Eyeshadow' },
        { id: 'blush',  label: 'Blush' },
        { id: 'liner',  label: 'Eyeliner' },
        { id: 'jewels', label: 'Bindi & Jewels' }
      ];

      let contentHtml = '';
      if (state.makeupSubTab === 'lips') {
        contentHtml = renderSwatchCards(LIPSTICKS, state.lip.id, 'data-lip', it => it.color);
      } else if (state.makeupSubTab === 'eyes') {
        contentHtml = renderSwatchCards(EYESHADOWS, state.shadow.id, 'data-shadow', it => it.isClear ? 'transparent' : it.color);
      } else if (state.makeupSubTab === 'blush') {
        contentHtml = renderSwatchCards(BLUSHES, state.blush.id, 'data-blush', it => it.isClear ? 'transparent' : it.color);
      } else if (state.makeupSubTab === 'liner') {
        contentHtml = renderSwatchCards(LINERS, state.liner.id, 'data-liner', it => it.swatch);
      } else {
        contentHtml = renderSwatchCards(JEWELS, state.jewel.id, 'data-jewel', it => it.swatch);
      }

      panelEl.innerHTML = `
        <div>
          <div class="glam-subtabs">
            ${subTabs.map(st => `
              <button type="button" data-msub="${st.id}" class="glam-subtab-btn ${state.makeupSubTab === st.id ? 'is-active' : ''}">${st.label}</button>
            `).join('')}
          </div>
          ${contentHtml}
        </div>`;

      panelEl.querySelectorAll('[data-msub]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.makeupSubTab = btn.getAttribute('data-msub');
          renderControls();
        });
      });

      const bindMakeup = (attr, list, key, label) => {
        panelEl.querySelectorAll(`[${attr}]`).forEach(btn => {
          btn.addEventListener('click', () => {
            if (!requireFed()) return;
            state[key] = list.find(x => x.id === btn.getAttribute(attr)) || state[key];
            state.runwayMode = false;
            state.speech = `Applied ${state[key].name} ${label}! 💄`;
            spendEnergy(4);
            spawnSparkles('✨', 4);
            updateBarsAndSpeech();
            renderControls();
          });
        });
      };
      bindMakeup('data-lip', LIPSTICKS, 'lip', 'lips');
      bindMakeup('data-shadow', EYESHADOWS, 'shadow', 'eyeshadow');
      bindMakeup('data-blush', BLUSHES, 'blush', 'blush');
      bindMakeup('data-liner', LINERS, 'liner', 'liner');
      bindMakeup('data-jewel', JEWELS, 'jewel', 'accent');
      return;
    }

    if (state.tab === 'hair') {
      panelEl.innerHTML = `
        <div class="space-y-5">
          <div>
            <div class="text-[11px] uppercase tracking-[0.16em] mb-3" style="color: var(--text-muted);">Signature Hairstyles</div>
            ${renderSwatchCards(HAIRSTYLES, state.hair.id, 'data-hair', () => state.hairColor.main)}
          </div>
          <div>
            <div class="text-[11px] uppercase tracking-[0.16em] mb-3" style="color: var(--text-muted);">Hair Shade</div>
            ${renderSwatchCards(HAIR_COLORS, state.hairColor.id, 'data-hcolor', it => `linear-gradient(135deg, ${it.main}, ${it.hi})`)}
          </div>
        </div>`;

      panelEl.querySelectorAll('[data-hair]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!requireFed()) return;
          state.hair = HAIRSTYLES.find(x => x.id === btn.getAttribute('data-hair')) || state.hair;
          state.speech = `Styled ${state.hair.name}! 💇‍♀️`;
          spendEnergy(4);
          spawnSparkles('🌸', 4);
          updateBarsAndSpeech();
          renderControls();
        });
      });
      panelEl.querySelectorAll('[data-hcolor]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.hairColor = HAIR_COLORS.find(x => x.id === btn.getAttribute('data-hcolor')) || state.hairColor;
          updateBarsAndSpeech();
          renderControls();
        });
      });
      return;
    }

    if (state.tab === 'dress') {
      panelEl.innerHTML = `
        <div class="space-y-3">
          <div class="text-[11px] uppercase tracking-[0.16em] mb-3" style="color: var(--text-muted);">Couture Wardrobe</div>
          ${renderSwatchCards(DRESSES, state.dress.id, 'data-dress', it => `linear-gradient(135deg, ${it.main} 60%, ${it.trim} 100%)`)}
        </div>`;

      panelEl.querySelectorAll('[data-dress]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.dress = DRESSES.find(x => x.id === btn.getAttribute('data-dress')) || state.dress;
          state.speech = `Dressed in ${state.dress.name}! Ready for the runway 👗✨`;
          spawnSparkles('✨', 5);
          updateBarsAndSpeech();
          renderControls();
        });
      });
    }
  }

  document.getElementById('glam-runway-btn')?.addEventListener('click', () => {
    if (!requireFed()) return;
    state.runwayMode = true;
    const score = computeGlamScore();
    state.speech = `Showstopper! Your couture look scored ${score}/100 on the runway! 🌟👑`;
    spawnSparkles('👑', 5);
    spawnSparkles('✨', 8);
    spawnSparkles('🌸', 6);
    updateBarsAndSpeech();
  });

  document.getElementById('glam-random-btn')?.addEventListener('click', () => {
    if (!requireFed()) return;
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    state.skin = pick(SKIN_TONES);
    state.glow = true;
    state.lip = pick(LIPSTICKS.slice(1));
    state.shadow = pick(EYESHADOWS.slice(1));
    state.blush = pick(BLUSHES.slice(1));
    state.liner = pick(LINERS.slice(1));
    state.jewel = pick(JEWELS.slice(1));
    state.hair = pick(HAIRSTYLES);
    state.hairColor = pick(HAIR_COLORS);
    state.dress = pick(DRESSES);
    state.runwayMode = true;
    state.speech = 'Surprise Saimah Signature Makeover! ✨💄';
    spawnSparkles('✨', 8);
    updateBarsAndSpeech();
    renderControls();
  });

  document.getElementById('glam-reset-btn')?.addEventListener('click', () => {
    state.hunger = 28;
    state.thirst = 32;
    state.glow = false;
    state.lip = LIPSTICKS[0];
    state.shadow = EYESHADOWS[0];
    state.blush = BLUSHES[0];
    state.liner = LINERS[0];
    state.jewel = JEWELS[0];
    state.hair = HAIRSTYLES[1];
    state.dress = DRESSES[0];
    state.runwayMode = false;
    state.tab = 'cafe';
    state.makeupSubTab = 'lips';
    state.speech = 'Fresh canvas! Feed me a snack or drink first before makeup 🍓☕';
    updateBarsAndSpeech();
    renderControls();
  });

  updateBarsAndSpeech();
  renderControls();
})();
