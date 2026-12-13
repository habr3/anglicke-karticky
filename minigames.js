/**
 * MINIGAMES.JS - Herní aréna (Street Fighter + Wizard Fighter)
 * Testovací minihry (výběr ze 4 možností) poháněné energií z lekcí slovíček.
 */

(function () {
  const OPPONENTS = {
    fighter: [
      {
        id: 'ninja',
        name: 'Stínový Ninja',
        tier: 'Lehký • 100 HP',
        hp: 100,
        enemyDamage: 18,
        emoji: '🥷',
        attackProj: '✦',
        attackColor: '#F43F5E',
        attackBeam: false
      },
      {
        id: 'cyber',
        name: 'Kyber Robo',
        tier: 'Střední • 140 HP',
        hp: 140,
        enemyDamage: 22,
        emoji: '🤖',
        attackProj: '⚡',
        attackColor: '#22D3EE',
        attackBeam: true
      },
      {
        id: 'dragon',
        name: 'Dračí Šampion',
        tier: 'Boss • 180 HP',
        hp: 180,
        enemyDamage: 25,
        emoji: '🐉',
        attackProj: '🔥',
        attackColor: '#F97316',
        attackBeam: true
      }
    ],
    wizard: [
      {
        id: 'pixie',
        name: 'Zlobivý Skřítek',
        tier: 'Lehký • 100 HP',
        hp: 100,
        enemyDamage: 18,
        emoji: '🧚',
        attackProj: '❄️',
        attackColor: '#38BDF8',
        attackBeam: false
      },
      {
        id: 'wraith',
        name: 'Stínový Přízrak',
        tier: 'Střední • 140 HP',
        hp: 140,
        enemyDamage: 22,
        emoji: '👻',
        attackProj: '🟣',
        attackColor: '#A855F7',
        attackBeam: true
      },
      {
        id: 'darkdragon',
        name: 'Temný Bazilišek',
        tier: 'Boss • 180 HP',
        hp: 180,
        enemyDamage: 25,
        emoji: '🐲',
        attackProj: '💚',
        attackColor: '#10B981',
        attackBeam: true
      }
    ]
  };

  const FIGHTER_MOVES = [
    { anim: 'anim-sf-punch', callout: 'UPPERCUT!', proj: '💥', beam: false, colors: ['#FDE047', '#F97316', '#EF4444'] },
    { anim: 'anim-sf-kick', callout: 'FLYING KICK!', proj: '⚡', beam: false, colors: ['#38BDF8', '#FDE047', '#FFFFFF'] },
    { anim: 'anim-sf-spin', callout: 'TORNADO KICK!', proj: '🌪️', beam: false, colors: ['#FB923C', '#FDE047', '#F43F5E'] },
    { anim: 'anim-sf-punch', callout: 'SHORYUKEN!', proj: '🔥', beam: false, colors: ['#F97316', '#FDE047', '#EF4444'] }
  ];

  const WIZARD_SPELLS = [
    { anim: 'anim-wiz-cast', callout: 'EXPELLIARMUS!', proj: '⚡', beam: true, beamClass: 'beam-crimson', colors: ['#F87171', '#FDE047', '#FFFFFF'] },
    { anim: 'anim-wiz-cast', callout: 'STUPOR!', proj: '🔴✨', beam: false, beamClass: '', colors: ['#FB7185', '#F43F5E', '#FDE047'] },
    { anim: 'anim-wiz-leap', callout: 'LUMOS MAXIMA!', proj: '🌟', beam: true, beamClass: 'beam-gold', colors: ['#FEF08A', '#FBBF24', '#FFFFFF'] },
    { anim: 'anim-wiz-cast', callout: 'INCENDIO!', proj: '🔥✨', beam: false, beamClass: '', colors: ['#FB923C', '#FDE047', '#EF4444'] }
  ];

  // =========================================================================
  // PROPRACOVANÉ SVG POSTAVY A PROSTŘEDÍ
  // =========================================================================

  function getPlayerSvg(gameType) {
    if (gameType === 'wizard') {
      return `
        <svg viewBox="0 0 130 145" class="actor-svg" aria-label="Wizard Fighter">
          <defs>
            <radialGradient id="wizAuraGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#C084FC" stop-opacity="0.7"/>
              <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="wizCloakGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#312E81"/>
              <stop offset="100%" stop-color="#0F172A"/>
            </linearGradient>
          </defs>
          <!-- Magický kruh pod nohama (zobrazí se při kombu) -->
          <ellipse cx="56" cy="134" rx="34" ry="8" fill="none" stroke="#C084FC" stroke-width="2" stroke-dasharray="6 4" class="combo-aura-ring"/>
          <!-- Stín -->
          <ellipse cx="56" cy="135" rx="26" ry="5" fill="#000" opacity="0.35"/>
          <!-- Vlající plášť -->
          <path d="M36 68 L16 132 Q40 126 56 132 Q72 126 90 132 L76 68 Z" fill="url(#wizCloakGrad)" stroke="#6366F1" stroke-width="1.8" class="svg-cape"/>
          <!-- Kouzelnické hvězdičky na plášti -->
          <text x="28" y="114" font-size="8" fill="#FDE047" opacity="0.8">✦</text>
          <text x="68" y="108" font-size="7" fill="#38BDF8" opacity="0.8">✦</text>
          <!-- Šála (červeno-zlatá) -->
          <path d="M40 66 Q56 75 72 66 L75 78 Q56 85 38 78 Z" fill="#B91C1C"/>
          <rect x="44" y="69" width="6" height="9" fill="#FBBF24" rx="1"/>
          <rect x="58" y="69" width="6" height="9" fill="#FBBF24" rx="1"/>
          <path d="M58 76 L70 104 L61 107 L51 78 Z" fill="#B91C1C"/>
          <rect x="57" y="87" width="8" height="4" fill="#FBBF24" transform="rotate(-18 57 87)"/>
          <!-- Vlasy a obličej -->
          <path d="M35 45 Q32 74 42 77 L70 77 Q78 72 74 45 Z" fill="#78350F"/>
          <circle cx="56" cy="52" r="15.5" fill="#FDE68A"/>
          <circle cx="61" cy="50" r="2.4" fill="#1E293B"/>
          <circle cx="51" cy="50" r="2.4" fill="#1E293B"/>
          <circle cx="61.8" cy="49.2" r="0.8" fill="#FFF"/>
          <circle cx="51.8" cy="49.2" r="0.8" fill="#FFF"/>
          <path d="M51 58 Q56 62 61 58" stroke="#9A3412" stroke-width="2" fill="none" stroke-linecap="round"/>
          <!-- Kouzelnický klobouk -->
          <ellipse cx="56" cy="39" rx="30" ry="6.5" fill="#1E1B4B" stroke="#FBBF24" stroke-width="1.6"/>
          <path d="M34 38 L52 6 L75 38 Z" fill="#312E81" stroke="#4338CA" stroke-width="1.2"/>
          <path d="M39 34 Q56 38 71 34" stroke="#FBBF24" stroke-width="3.2" fill="none"/>
          <text x="50" y="28" font-size="10" fill="#FDE047">★</text>
          <!-- Ruka s kouzelnou hůlkou -->
          <g class="svg-wand-arm">
            <path d="M70 76 L96 64" stroke="#1E1B4B" stroke-width="8.5" stroke-linecap="round"/>
            <circle cx="97" cy="63" r="4.8" fill="#FDE68A"/>
            <line x1="98" y1="62" x2="122" y2="48" stroke="#92400E" stroke-width="3.8" stroke-linecap="round"/>
            <circle cx="122" cy="48" r="10" fill="url(#wizAuraGrad)" class="wand-pulse"/>
            <circle cx="122" cy="48" r="4.5" fill="#38BDF8" opacity="0.85"/>
            <circle cx="122" cy="48" r="2.2" fill="#FFFFFF"/>
          </g>
        </svg>
      `;
    }

    // Street Fighter (propracovaný bojovník s vlající čelenkou a dynamickým postojem)
    return `
      <svg viewBox="0 0 130 145" class="actor-svg" aria-label="Street Fighter">
        <defs>
          <linearGradient id="sfGiGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="100%" stop-color="#CBD5E1"/>
          </linearGradient>
          <linearGradient id="sfGloveGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F97316"/>
            <stop offset="100%" stop-color="#DC2626"/>
          </linearGradient>
        </defs>
        <!-- Plamenný kruh při kombu -->
        <ellipse cx="56" cy="134" rx="34" ry="8" fill="none" stroke="#F97316" stroke-width="2.5" stroke-dasharray="8 4" class="combo-aura-ring"/>
        <!-- Stín -->
        <ellipse cx="56" cy="135" rx="28" ry="5" fill="#000" opacity="0.4"/>
        <!-- Nohy v bojovém postoji -->
        <path d="M44 96 L28 132 L43 132 L54 102 Z" fill="url(#sfGiGrad)" stroke="#94A3B8" stroke-width="1.5"/>
        <path d="M64 96 L82 132 L68 132 L56 102 Z" fill="url(#sfGiGrad)" stroke="#94A3B8" stroke-width="1.5"/>
        <!-- Boty / bandáže -->
        <rect x="27" y="125" width="16" height="8" fill="#1E293B" rx="3"/>
        <rect x="68" y="125" width="16" height="8" fill="#1E293B" rx="3"/>
        <!-- Tělo / karate kimono -->
        <path d="M36 58 L75 58 L72 99 L38 99 Z" fill="url(#sfGiGrad)" stroke="#94A3B8" stroke-width="1.8"/>
        <path d="M46 58 L56 77 L66 58" fill="#FDBA74"/>
        <path d="M46 58 L56 77 L66 58" fill="none" stroke="#475569" stroke-width="2"/>
        <!-- Černý pásek -->
        <rect x="37" y="86" width="36" height="7.5" fill="#0F172A" rx="2"/>
        <path d="M55 92 L48 110 L54 112 L60 93 Z" fill="#0F172A"/>
        <!-- Hlava -->
        <circle cx="56" cy="40" r="15.5" fill="#FDBA74"/>
        <!-- Špičaté anime vlasy -->
        <path d="M39 36 L43 21 L50 27 L57 18 L63 26 L70 22 L72 36 L66 32 L60 35 L54 31 L46 35 Z" fill="#1E293B"/>
        <!-- Vlající červená čelenka -->
        <g class="svg-headband">
          <path d="M40 33 L16 39 L20 45 L41 37 Z" fill="#DC2626"/>
          <path d="M40 36 L20 49 L26 52 L42 39 Z" fill="#EF4444"/>
        </g>
        <rect x="40" y="31.5" width="32" height="5.5" fill="#EF4444" rx="2"/>
        <!-- Odhodlaný výraz -->
        <path d="M55 37 L66 39" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="59" y="40" width="5" height="2.6" fill="#0F172A" rx="1"/>
        <path d="M56 48 L64 47" stroke="#7C2D12" stroke-width="2" stroke-linecap="round"/>
        <!-- Zadní paže -->
        <path d="M42 66 L26 76 L44 82" stroke="#FDBA74" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle cx="48" cy="82" r="8.5" fill="url(#sfGloveGrad)" stroke="#991B1B" stroke-width="1.8"/>
        <!-- Přední úderná paže -->
        <g class="svg-punch-arm">
          <path d="M70 64 L94 67" stroke="#FDBA74" stroke-width="8.5" stroke-linecap="round"/>
          <circle cx="100" cy="67" r="10.5" fill="url(#sfGloveGrad)" stroke="#991B1B" stroke-width="2"/>
          <circle cx="102" cy="64" r="3.2" fill="#FED7AA" opacity="0.75"/>
        </g>
      </svg>
    `;
  }

  function getEnemySvg(opponentId) {
    switch (opponentId) {
      case 'ninja':
        return `
          <svg viewBox="0 0 130 145" class="actor-svg" aria-label="Stínový Ninja">
            <ellipse cx="64" cy="135" rx="26" ry="5" fill="#000" opacity="0.4"/>
            <path d="M48 96 L34 132 L48 132 L56 102 Z" fill="#1E293B"/>
            <path d="M68 96 L84 132 L70 132 L60 102 Z" fill="#1E293B"/>
            <path d="M42 58 L80 58 L76 99 L44 99 Z" fill="#0F172A" stroke="#334155" stroke-width="2"/>
            <rect x="43" y="84" width="35" height="6.5" fill="#EF4444" rx="2"/>
            <!-- Katana na zádech -->
            <line x1="76" y1="62" x2="108" y2="26" stroke="#CBD5E1" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="94" y1="38" x2="102" y2="46" stroke="#FBBF24" stroke-width="3.5" stroke-linecap="round"/>
            <!-- Hlava -->
            <circle cx="60" cy="41" r="15.5" fill="#0F172A"/>
            <rect x="46" y="36" width="20" height="7.5" fill="#FDE68A" rx="3"/>
            <circle cx="52" cy="39.5" r="2.4" fill="#EF4444"/>
            <circle cx="60" cy="39.5" r="2.4" fill="#EF4444"/>
            <path d="M75 35 L100 29 L95 37 L75 40 Z" fill="#EF4444" class="svg-headband"/>
            <!-- Ruka -->
            <path d="M44 66 L22 68" stroke="#1E293B" stroke-width="8.5" stroke-linecap="round"/>
            <circle cx="18" cy="68" r="8.5" fill="#EF4444" stroke="#7F1D1D" stroke-width="1.8"/>
          </svg>
        `;
      case 'cyber':
        return `
          <svg viewBox="0 0 130 145" class="actor-svg" aria-label="Kyber Robo">
            <ellipse cx="64" cy="135" rx="28" ry="5" fill="#000" opacity="0.4"/>
            <rect x="44" y="96" width="14" height="34" fill="#334155" rx="4" stroke="#22D3EE" stroke-width="1.2"/>
            <rect x="66" y="96" width="14" height="34" fill="#334155" rx="4" stroke="#22D3EE" stroke-width="1.2"/>
            <rect x="38" y="54" width="48" height="45" fill="#475569" stroke="#22D3EE" stroke-width="2.5" rx="8"/>
            <circle cx="62" cy="76" r="10.5" fill="#0891B2"/>
            <circle cx="62" cy="76" r="5.5" fill="#67E8F9" class="wand-pulse"/>
            <rect x="44" y="23" width="36" height="27" fill="#334155" stroke="#22D3EE" stroke-width="2" rx="6"/>
            <rect x="46" y="32" width="24" height="7.5" fill="#06B6D4" rx="3"/>
            <line x1="62" y1="23" x2="62" y2="12" stroke="#22D3EE" stroke-width="3"/>
            <circle cx="62" cy="10" r="4.5" fill="#F43F5E"/>
            <path d="M38 66 L16 70" stroke="#64748B" stroke-width="10.5" stroke-linecap="round"/>
            <circle cx="15" cy="70" r="10" fill="#06B6D4" stroke="#CFFAFE" stroke-width="1.5"/>
          </svg>
        `;
      case 'dragon':
        return `
          <svg viewBox="0 0 130 145" class="actor-svg" aria-label="Dračí Šampion">
            <ellipse cx="64" cy="135" rx="30" ry="5" fill="#000" opacity="0.45"/>
            <path d="M72 60 L118 26 L108 74 L76 80 Z" fill="#991B1B" stroke="#F59E0B" stroke-width="2" class="svg-cape"/>
            <path d="M44 96 L34 132 L50 132 L56 100 Z" fill="#7F1D1D"/>
            <path d="M66 96 L84 132 L68 132 L60 100 Z" fill="#7F1D1D"/>
            <path d="M38 56 L82 56 L78 99 L42 99 Z" fill="#B91C1C" stroke="#FBBF24" stroke-width="2"/>
            <path d="M50 60 L70 60 L66 95 L54 95 Z" fill="#F59E0B" opacity="0.9"/>
            <path d="M48 27 L36 8 L54 24 Z" fill="#FBBF24"/>
            <path d="M70 27 L84 8 L66 24 Z" fill="#FBBF24"/>
            <circle cx="59" cy="40" r="16.5" fill="#991B1B"/>
            <circle cx="51" cy="39" r="3.2" fill="#FDE047"/>
            <circle cx="61" cy="39" r="3.2" fill="#FDE047"/>
            <path d="M38 66 L14 66" stroke="#B91C1C" stroke-width="9.5" stroke-linecap="round"/>
            <circle cx="14" cy="66" r="11" fill="#F59E0B" stroke="#FEF08A" stroke-width="1.5"/>
          </svg>
        `;
      case 'pixie':
        return `
          <svg viewBox="0 0 130 145" class="actor-svg" aria-label="Zlobivý Skřítek">
            <ellipse cx="62" cy="134" rx="20" ry="4.5" fill="#000" opacity="0.3"/>
            <ellipse cx="86" cy="54" rx="24" ry="11" fill="#BAE6FD" opacity="0.75" transform="rotate(-24 86 54)" class="svg-cape"/>
            <ellipse cx="90" cy="72" rx="18" ry="8.5" fill="#E0F2FE" opacity="0.65" transform="rotate(15 90 72)"/>
            <ellipse cx="62" cy="78" rx="17" ry="23" fill="#0284C7" stroke="#7DD3FC" stroke-width="1.5"/>
            <path d="M46 44 L26 32 L44 52 Z" fill="#38BDF8"/>
            <path d="M74 44 L94 32 L76 52 Z" fill="#38BDF8"/>
            <circle cx="60" cy="48" r="16.5" fill="#38BDF8"/>
            <circle cx="53" cy="47" r="3.3" fill="#FEF08A"/>
            <circle cx="64" cy="47" r="3.3" fill="#FEF08A"/>
            <path d="M51 56 Q59 63 66 55" stroke="#0C4A6E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <circle cx="24" cy="66" r="8" fill="#7DD3FC" opacity="0.85" class="wand-pulse"/>
          </svg>
        `;
      case 'wraith':
        return `
          <svg viewBox="0 0 130 145" class="actor-svg" aria-label="Stínový Přízrak">
            <ellipse cx="62" cy="136" rx="24" ry="4.5" fill="#4C1D95" opacity="0.45"/>
            <path d="M62 18 Q90 22 92 62 L100 128 Q82 114 72 130 Q62 114 50 130 Q38 116 26 126 L34 62 Q36 22 62 18 Z" fill="#1E1B4B" stroke="#8B5CF6" stroke-width="2" class="svg-cape"/>
            <ellipse cx="58" cy="46" rx="15" ry="18" fill="#020617"/>
            <circle cx="52" cy="44" r="3.2" fill="#C084FC"/>
            <circle cx="62" cy="44" r="3.2" fill="#C084FC"/>
            <circle cx="22" cy="70" r="11" fill="#9333EA" opacity="0.55" class="wand-pulse"/>
            <circle cx="22" cy="70" r="5" fill="#F3E8FF"/>
          </svg>
        `;
      case 'darkdragon':
      default:
        return `
          <svg viewBox="0 0 130 145" class="actor-svg" aria-label="Temný Bazilišek">
            <ellipse cx="64" cy="135" rx="28" ry="5" fill="#000" opacity="0.4"/>
            <path d="M68 46 L112 18 L102 66 L76 74 Z" fill="#065F46" stroke="#34D399" stroke-width="2" class="svg-cape"/>
            <path d="M46 128 Q34 98 58 84 Q82 72 66 46" stroke="#059669" stroke-width="23" fill="none" stroke-linecap="round"/>
            <path d="M48 128 Q38 100 58 86 Q78 74 64 50" stroke="#34D399" stroke-width="7.5" fill="none" stroke-linecap="round" opacity="0.65"/>
            <ellipse cx="52" cy="42" rx="21" ry="15.5" fill="#047857" stroke="#6EE7B7" stroke-width="2"/>
            <path d="M58 27 L74 12 L70 31 Z" fill="#FBBF24"/>
            <circle cx="44" cy="40" r="3.8" fill="#FDE047"/>
            <circle cx="44" cy="40" r="1.6" fill="#0F172A"/>
            <path d="M31 48 L16 52 L23 55 L14 59" stroke="#F43F5E" stroke-width="2.6" fill="none" stroke-linecap="round"/>
          </svg>
        `;
    }
  }

  function renderStageBackground(gameType) {
    const bg = document.getElementById('battle-bg-layer');
    if (!bg) return;
    if (gameType === 'wizard') {
      bg.innerHTML = `
        <div class="wizard-stars"></div>
        <div class="wizard-moon"></div>
        <div class="wizard-arches"></div>
        <div class="wizard-candle c1">🕯️</div>
        <div class="wizard-candle c2">🕯️</div>
        <div class="wizard-candle c3">🕯️</div>
        <div class="wizard-candle c4">🕯️</div>
        <div class="wizard-dust d1">✦</div>
        <div class="wizard-dust d2">✨</div>
        <div class="wizard-dust d3">✦</div>
      `;
    } else {
      bg.innerHTML = `
        <div class="fighter-sun"></div>
        <div class="fighter-skyline"></div>
        <div class="fighter-spotlight left"></div>
        <div class="fighter-spotlight right"></div>
        <div class="fighter-grid-lines"></div>
      `;
    }
  }

  // =========================================================================
  // STAV MINIHRY
  // =========================================================================

  const arenaState = {
    selectedGame: 'fighter', // 'fighter' | 'wizard'
    selectedOpponentIdx: 0,
    selectedChapterId: 'all',
    mode: 'cz-en',

    active: false,
    locked: false,
    playerHp: 100,
    playerMaxHp: 100,
    enemyHp: 100,
    enemyMaxHp: 100,
    enemyDamage: 18,
    opponent: null,
    combo: 0,
    maxCombo: 0,
    specialCharge: 0, // 0..3
    correctCount: 0,
    totalAnswered: 0,
    wordPool: [],
    allWordsPool: [],
    poolCursor: 0,
    currentQuestion: null
  };

  function getAllAppWords() {
    const all = [];
    if (!state || !state.data || !Array.isArray(state.data.chapters)) return all;
    state.data.chapters.forEach(chap => {
      if (Array.isArray(chap.words)) {
        chap.words.forEach(w => {
          if (w && w.cz && w.en) {
            all.push({ cz: w.cz.trim(), en: w.en.trim(), chapterId: chap.id });
          }
        });
      }
    });
    return all;
  }

  function getSourceWords(chapterId) {
    const all = getAllAppWords();
    if (!chapterId || chapterId === 'all') return all;
    return all.filter(w => w.chapterId === chapterId);
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // =========================================================================
  // LOBBY (VÝBĚR MINIHRY)
  // =========================================================================

  function renderOpponentsGrid() {
    const grid = document.getElementById('arena-opponent-grid');
    if (!grid) return;
    const list = OPPONENTS[arenaState.selectedGame] || OPPONENTS.fighter;
    if (arenaState.selectedOpponentIdx >= list.length) {
      arenaState.selectedOpponentIdx = 0;
    }

    grid.innerHTML = '';
    list.forEach((opp, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `opponent-card${idx === arenaState.selectedOpponentIdx ? ' active' : ''}`;
      btn.innerHTML = `
        <span class="opponent-emoji">${opp.emoji}</span>
        <strong class="opponent-name">${escapeHtml(opp.name)}</strong>
        <small class="opponent-tier">${escapeHtml(opp.tier)}</small>
      `;
      btn.addEventListener('click', () => {
        arenaState.selectedOpponentIdx = idx;
        renderOpponentsGrid();
      });
      grid.appendChild(btn);
    });
  }

  function populateArenaChapterSelect() {
    const sel = document.getElementById('arena-chapter-select');
    if (!sel) return;

    const allWords = getAllAppWords();
    const prevValue = arenaState.selectedChapterId || 'all';
    sel.innerHTML = '';

    const optAll = document.createElement('option');
    optAll.value = 'all';
    optAll.textContent = `🌟 Všechny kapitoly (${allWords.length} slovíček)`;
    sel.appendChild(optAll);

    const chapters = typeof getChaptersNewestFirst === 'function'
      ? getChaptersNewestFirst()
      : (state.data.chapters || []);

    chapters.forEach(ch => {
      const count = Array.isArray(ch.words) ? ch.words.length : 0;
      if (count > 0) {
        const opt = document.createElement('option');
        opt.value = ch.id;
        opt.textContent = `${ch.emoji || '📘'} ${ch.title} (${count} slovíček)`;
        sel.appendChild(opt);
      }
    });

    const hasPrev = Array.from(sel.options).some(o => o.value === prevValue);
    sel.value = hasPrev ? prevValue : 'all';
    arenaState.selectedChapterId = sel.value;

    if (typeof renderCustomSelect === 'function') {
      renderCustomSelect(sel);
    }
  }

  function renderLobby() {
    updateHeaderStats();
    const energy = typeof state.data.energy === 'number' ? state.data.energy : 0;
    const pct = Math.max(0, Math.min(100, Math.round((energy / MAX_ENERGY) * 100)));

    const energyEl = document.getElementById('lobby-energy-value');
    if (energyEl) energyEl.textContent = `${energy} / ${MAX_ENERGY}`;

    const fillEl = document.getElementById('lobby-battery-fill');
    if (fillEl) fillEl.style.width = `${pct}%`;

    const gs = state.data.gameStats || { fighterWins: 0, wizardWins: 0 };
    const fBadge = document.getElementById('wins-fighter-badge');
    const wBadge = document.getElementById('wins-wizard-badge');
    if (fBadge) fBadge.textContent = `🏆 ${gs.fighterWins || 0} výher`;
    if (wBadge) wBadge.textContent = `🏆 ${gs.wizardWins || 0} výher`;

    document.querySelectorAll('.game-choice-card').forEach(card => {
      card.classList.toggle('active', card.getAttribute('data-game') === arenaState.selectedGame);
    });

    renderOpponentsGrid();
    populateArenaChapterSelect();
    updateLobbyStartButton();
  }

  function updateLobbyStartButton() {
    const startBtn = document.getElementById('btn-start-arena-battle');
    const warnEl = document.getElementById('arena-lobby-warning');
    if (!startBtn || !warnEl) return;

    const energy = typeof state.data.energy === 'number' ? state.data.energy : 0;
    const allWords = getAllAppWords();
    const sourceWords = getSourceWords(arenaState.selectedChapterId);

    let warning = '';
    if (allWords.length < 4) {
      warning = 'Pro výběr ze 4 možností potřebuješ v aplikaci alespoň 4 slovíčka.';
    } else if (sourceWords.length === 0) {
      warning = 'Vybraná kapitola neobsahuje žádná slovíčka.';
    } else if (energy < MINIGAME_COST) {
      warning = `Nedostatek energie v baterce (${energy} / ${MINIGAME_COST} ⚡). Procvič jednu lekci kartiček a baterka se nabije!`;
    }

    if (warning) {
      warnEl.textContent = warning;
      warnEl.classList.remove('hidden');
      startBtn.disabled = true;
    } else {
      warnEl.classList.add('hidden');
      startBtn.disabled = false;
    }
  }

  // =========================================================================
  // SPUŠTĚNÍ A PRŮBĚH SOUBOJE
  // =========================================================================

  function startBattle() {
    const allWords = getAllAppWords();
    const sourceWords = getSourceWords(arenaState.selectedChapterId);
    if (allWords.length < 4 || sourceWords.length === 0) {
      updateLobbyStartButton();
      return;
    }
    if (!state.spendEnergy(MINIGAME_COST)) {
      updateLobbyStartButton();
      return;
    }

    const oppList = OPPONENTS[arenaState.selectedGame] || OPPONENTS.fighter;
    const opponent = oppList[arenaState.selectedOpponentIdx] || oppList[0];

    arenaState.active = true;
    arenaState.locked = false;
    arenaState.playerMaxHp = 100;
    arenaState.playerHp = 100;
    arenaState.enemyMaxHp = opponent.hp;
    arenaState.enemyHp = opponent.hp;
    arenaState.enemyDamage = opponent.enemyDamage;
    arenaState.opponent = opponent;
    arenaState.combo = 0;
    arenaState.maxCombo = 0;
    arenaState.specialCharge = 0;
    arenaState.correctCount = 0;
    arenaState.totalAnswered = 0;
    arenaState.allWordsPool = allWords;
    arenaState.wordPool = shuffleArray(sourceWords);
    arenaState.poolCursor = 0;

    const shell = document.getElementById('arena-battle-shell');
    if (shell) {
      shell.classList.toggle('theme-fighter', arenaState.selectedGame === 'fighter');
      shell.classList.toggle('theme-wizard', arenaState.selectedGame === 'wizard');
    }

    const isWizard = arenaState.selectedGame === 'wizard';
    document.getElementById('battle-stage-title').textContent = isWizard
      ? '🪄 WIZARD FIGHTER'
      : '🥊 STREET FIGHTER';
    document.getElementById('hud-player-name').textContent = isWizard ? 'WIZARD' : 'FIGHTER';
    document.getElementById('hud-enemy-name').textContent = opponent.name.toUpperCase();
    document.getElementById('hud-enemy-tier').textContent = opponent.tier;
    document.getElementById('hud-vs-badge').textContent = isWizard ? '🪄' : 'VS';
    document.getElementById('special-bar-label').textContent = isWizard ? 'PATRONUS' : 'HADOUKEN';

    renderStageBackground(arenaState.selectedGame);
    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');
    playerActor.className = 'battle-actor actor-player';
    enemyActor.className = 'battle-actor actor-enemy';
    playerActor.innerHTML = getPlayerSvg(arenaState.selectedGame);
    enemyActor.innerHTML = getEnemySvg(opponent.id);

    document.getElementById('battle-result-overlay').classList.add('hidden');
    document.getElementById('battle-vfx-layer').innerHTML = '';

    updateBattleHud();
    showView('view-arena-battle');
    SoundSystem.playFlip();
    loadNextQuestion();
  }

  function updateBattleHud() {
    const pPct = Math.max(0, Math.round((arenaState.playerHp / arenaState.playerMaxHp) * 100));
    const ePct = Math.max(0, Math.round((arenaState.enemyHp / arenaState.enemyMaxHp) * 100));
    const sPct = Math.min(100, Math.round((arenaState.specialCharge / 3) * 100));

    document.getElementById('hud-player-hp-text').textContent = Math.max(0, arenaState.playerHp);
    document.getElementById('hud-enemy-hp-text').textContent = Math.max(0, arenaState.enemyHp);

    const pFill = document.getElementById('hud-player-hp-fill');
    const eFill = document.getElementById('hud-enemy-hp-fill');
    pFill.style.width = `${pPct}%`;
    eFill.style.width = `${ePct}%`;
    pFill.classList.toggle('hp-low', pPct <= 30);
    eFill.classList.toggle('hp-low', ePct <= 30);

    const sFill = document.getElementById('hud-special-fill');
    sFill.style.width = `${sPct}%`;
    sFill.classList.toggle('is-full', arenaState.specialCharge >= 2);

    const playerActor = document.getElementById('battle-player-actor');
    if (playerActor) {
      playerActor.classList.toggle('has-combo-aura', arenaState.combo >= 2);
    }

    const comboBadge = document.getElementById('battle-combo-badge');
    if (arenaState.combo >= 2) {
      comboBadge.textContent = arenaState.selectedGame === 'wizard'
        ? `✨ ${arenaState.combo}x KOUZLO`
        : `🔥 ${arenaState.combo}x COMBO`;
      comboBadge.classList.remove('hidden');
    } else {
      comboBadge.classList.add('hidden');
    }
  }

  function pickNextWord() {
    if (arenaState.poolCursor >= arenaState.wordPool.length) {
      arenaState.wordPool = shuffleArray(arenaState.wordPool);
      arenaState.poolCursor = 0;
    }
    const word = arenaState.wordPool[arenaState.poolCursor];
    arenaState.poolCursor += 1;
    return word;
  }

  function buildQuestion() {
    const word = pickNextWord();
    const dir = arenaState.mode === 'random'
      ? (Math.random() > 0.5 ? 'cz-en' : 'en-cz')
      : arenaState.mode;

    const promptText = dir === 'cz-en' ? word.cz : word.en;
    const correctText = dir === 'cz-en' ? word.en : word.cz;
    const normCorrect = correctText.toLowerCase().trim();

    const candidates = shuffleArray(arenaState.allWordsPool);
    const distractors = [];
    const seen = new Set([normCorrect]);

    for (let i = 0; i < candidates.length && distractors.length < 3; i++) {
      const candidateText = dir === 'cz-en' ? candidates[i].en : candidates[i].cz;
      const norm = candidateText.toLowerCase().trim();
      if (!seen.has(norm) && candidateText.length > 0) {
        seen.add(norm);
        distractors.push(candidateText);
      }
    }

    const options = shuffleArray([
      { text: correctText, isCorrect: true },
      ...distractors.map(t => ({ text: t, isCorrect: false }))
    ]);

    return {
      word,
      dir,
      promptText,
      correctText,
      options
    };
  }

  function loadNextQuestion() {
    if (!arenaState.active) return;
    arenaState.locked = false;
    const q = buildQuestion();
    arenaState.currentQuestion = q;

    const dirBadge = document.getElementById('battle-prompt-dir');
    const promptEl = document.getElementById('battle-prompt-word');
    const audioBtn = document.getElementById('battle-audio-btn');
    const grid = document.getElementById('battle-options-grid');

    dirBadge.textContent = q.dir === 'cz-en' ? '🇨🇿 ➔ 🇬🇧 Anglicky' : '🇬🇧 ➔ 🇨🇿 Česky';
    promptEl.textContent = q.promptText;

    // U EN->CZ je tlačítko výslovnosti viditelné hned; u CZ->EN se ukáže po odpovědi
    // (a navíc má každá anglická možnost vlastní malou ikonku 🔊!)
    audioBtn.classList.toggle('hidden', q.dir !== 'en-cz');

    const letters = ['A', 'B', 'C', 'D'];
    grid.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'battle-option-btn';
      btn.setAttribute('data-opt-idx', String(idx));

      const hasOptAudio = q.dir === 'cz-en';
      btn.innerHTML = `
        <span class="opt-key">${letters[idx]}</span>
        <span class="opt-text">${escapeHtml(opt.text)}</span>
        ${hasOptAudio ? `<span class="opt-audio-btn" role="button" tabindex="0" title="Přehrát výslovnost">🔊</span>` : ''}
      `;

      if (hasOptAudio) {
        const optSpeaker = btn.querySelector('.opt-audio-btn');
        if (optSpeaker) {
          optSpeaker.addEventListener('click', (e) => {
            e.stopPropagation();
            SoundSystem.speakEnglish(opt.text);
          });
        }
      }

      btn.addEventListener('click', () => handleAnswer(idx));
      grid.appendChild(btn);
    });
  }

  // =========================================================================
  // VIZUÁLNÍ EFEKTY (ČÁSTICE, PAPRSKY, ZÁBLESKY, KOMBO)
  // =========================================================================

  function spawnVfx(text, type, side) {
    const layer = document.getElementById('battle-vfx-layer');
    if (!layer) return;

    const el = document.createElement('div');
    el.className = `vfx-float vfx-${type} vfx-side-${side}`;
    el.textContent = text;
    layer.appendChild(el);

    setTimeout(() => el.remove(), 950);
  }

  function spawnParticles(side, colors, count = 14) {
    const layer = document.getElementById('battle-vfx-layer');
    if (!layer) return;

    const originX = side === 'enemy' ? 76 : 24;
    const originY = 52;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'vfx-particle';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 24 + Math.random() * 54;
      const dx = Math.round(Math.cos(angle) * dist);
      const dy = Math.round(Math.sin(angle) * dist);
      const size = 5 + Math.random() * 6;
      const color = colors[i % colors.length];

      p.style.left = `${originX}%`;
      p.style.top = `${originY}%`;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.backgroundColor = color;
      p.style.boxShadow = `0 0 8px ${color}`;
      p.style.setProperty('--dx', `${dx}px`);
      p.style.setProperty('--dy', `${dy}px`);

      layer.appendChild(p);
      setTimeout(() => p.remove(), 580);
    }
  }

  function spawnImpactStar(side, isWizard, isSuper) {
    const layer = document.getElementById('battle-vfx-layer');
    if (!layer) return;

    const star = document.createElement('div');
    star.className = `vfx-impact-star vfx-impact-${side}${isSuper ? ' is-super' : ''}${isWizard ? ' is-wizard' : ''}`;
    star.textContent = isWizard ? (isSuper ? '✦' : '✴') : '💥';
    layer.appendChild(star);
    setTimeout(() => star.remove(), 480);
  }

  function triggerStageFlash(flashClass) {
    const flash = document.getElementById('battle-flash-layer');
    if (!flash) return;
    flash.className = 'battle-flash-layer';
    void flash.offsetWidth;
    flash.classList.add(flashClass);
    setTimeout(() => {
      flash.className = 'battle-flash-layer';
    }, 360);
  }

  function fireBeam(beamClass, fromEnemy = false) {
    const beam = document.getElementById('battle-beam');
    if (!beam) return;
    beam.className = `battle-beam ${beamClass}${fromEnemy ? ' beam-from-enemy' : ''}`;
    setTimeout(() => {
      beam.className = 'battle-beam hidden';
    }, 460);
  }

  function fireProjectile(symbol, isSuper, isWizard, fromEnemy = false) {
    const proj = document.getElementById('battle-projectile');
    if (!proj) return;
    proj.className = 'battle-projectile';
    proj.textContent = symbol;

    if (fromEnemy) {
      proj.classList.add('proj-enemy');
    } else if (isWizard) {
      proj.classList.add(isSuper ? 'proj-wizard-super' : 'proj-wizard');
    } else {
      proj.classList.add(isSuper ? 'proj-fighter-super' : 'proj-fighter');
    }

    setTimeout(() => {
      proj.className = 'battle-projectile hidden';
    }, 520);
  }

  function triggerStageShake(strong = false) {
    const stage = document.getElementById('battle-stage');
    if (!stage) return;
    stage.classList.remove('stage-shake', 'stage-shake-strong');
    void stage.offsetWidth;
    stage.classList.add(strong ? 'stage-shake-strong' : 'stage-shake');
    setTimeout(() => {
      stage.classList.remove('stage-shake', 'stage-shake-strong');
    }, 420);
  }

  function resetActorAnims(actor) {
    actor.classList.remove(
      'anim-sf-punch', 'anim-sf-kick', 'anim-sf-spin',
      'anim-wiz-cast', 'anim-wiz-leap',
      'anim-super', 'anim-enemy-attack', 'anim-hurt'
    );
  }

  function handleAnswer(optionIdx) {
    if (!arenaState.active || arenaState.locked || !arenaState.currentQuestion) return;
    arenaState.locked = true;

    const q = arenaState.currentQuestion;
    const chosen = q.options[optionIdx];
    const buttons = document.querySelectorAll('#battle-options-grid .battle-option-btn');
    const isWizard = arenaState.selectedGame === 'wizard';

    // Po odpovědi ukážeme hlavní tlačítko Přehrát i v režimu CZ->EN
    const audioBtn = document.getElementById('battle-audio-btn');
    if (audioBtn) audioBtn.classList.remove('hidden');

    arenaState.totalAnswered += 1;

    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');

    if (chosen && chosen.isCorrect) {
      // SPRÁVNÁ ODPOVĚĎ -> HRÁČ ÚTOČÍ
      arenaState.correctCount += 1;
      arenaState.combo += 1;
      if (arenaState.combo > arenaState.maxCombo) {
        arenaState.maxCombo = arenaState.combo;
      }
      arenaState.specialCharge += 1;

      if (buttons[optionIdx]) buttons[optionIdx].classList.add('is-correct');

      const isSuper = arenaState.specialCharge >= 3;
      const damage = isSuper
        ? 36
        : Math.min(28, 20 + (arenaState.combo - 1) * 2);

      const movePool = isWizard ? WIZARD_SPELLS : FIGHTER_MOVES;
      const move = movePool[Math.floor(Math.random() * movePool.length)];

      if (isSuper) {
        arenaState.specialCharge = 0;
        if (isWizard) SoundSystem.playSuperSpell();
        else SoundSystem.playSuperHit();
      } else {
        if (isWizard) SoundSystem.playSpell();
        else SoundSystem.playPunch();
      }

      // Animace útoku hráče
      resetActorAnims(playerActor);
      void playerActor.offsetWidth;
      playerActor.classList.add(isSuper ? 'anim-super' : move.anim);

      if (isSuper) {
        fireBeam(isWizard ? 'beam-patronus' : 'beam-hadouken', false);
        fireProjectile(isWizard ? '🦌✨' : '🔵⚡', true, isWizard, false);
        triggerStageFlash(isWizard ? 'flash-patronus' : 'flash-super');
      } else {
        if (move.beam) {
          fireBeam(move.beamClass, false);
        }
        fireProjectile(move.proj, false, isWizard, false);
      }

      setTimeout(() => {
        arenaState.enemyHp = Math.max(0, arenaState.enemyHp - damage);
        resetActorAnims(enemyActor);
        void enemyActor.offsetWidth;
        enemyActor.classList.add('anim-hurt');
        triggerStageShake(isSuper);

        const particleColors = isSuper
          ? (isWizard ? ['#E0F2FE', '#38BDF8', '#FFFFFF', '#C084FC'] : ['#38BDF8', '#FDE047', '#F97316', '#FFFFFF'])
          : move.colors;
        spawnParticles('enemy', particleColors, isSuper ? 22 : 14);
        spawnImpactStar('enemy', isWizard, isSuper);

        const callout = isSuper
          ? (isWizard ? '✨ EXPECTO PATRONUM!' : '⚡ HADOUKEN SUPER!')
          : move.callout;

        spawnVfx(callout, isSuper ? 'super' : 'callout', 'center');
        spawnVfx(`-${damage} HP`, isSuper ? 'super-dmg' : 'dmg', 'enemy');
        updateBattleHud();
      }, 170);

      setTimeout(() => {
        resetActorAnims(playerActor);
        resetActorAnims(enemyActor);
        if (arenaState.enemyHp <= 0) {
          finishBattle(true);
        } else {
          loadNextQuestion();
        }
      }, 920);
    } else {
      // ŠPATNÁ ODPOVĚĎ -> SOUPEŘ ÚTOČÍ
      arenaState.combo = 0;
      arenaState.specialCharge = 0;

      if (buttons[optionIdx]) buttons[optionIdx].classList.add('is-wrong');
      q.options.forEach((opt, i) => {
        if (opt.isCorrect && buttons[i]) {
          buttons[i].classList.add('is-reveal');
        }
      });

      SoundSystem.playEnemyHit();

      resetActorAnims(enemyActor);
      void enemyActor.offsetWidth;
      enemyActor.classList.add('anim-enemy-attack');

      const opp = arenaState.opponent;
      if (opp && opp.attackBeam) {
        fireBeam('beam-enemy', true);
      }
      fireProjectile(opp ? opp.attackProj : '💥', false, isWizard, true);

      setTimeout(() => {
        arenaState.playerHp = Math.max(0, arenaState.playerHp - arenaState.enemyDamage);
        resetActorAnims(playerActor);
        void playerActor.offsetWidth;
        playerActor.classList.add('anim-hurt');
        triggerStageShake(false);
        triggerStageFlash('flash-damage');

        const enemyColor = opp ? opp.attackColor : '#EF4444';
        spawnParticles('player', [enemyColor, '#FCA5A5', '#FFFFFF'], 14);
        spawnImpactStar('player', isWizard, false);

        spawnVfx(`-${arenaState.enemyDamage} HP`, 'player-dmg', 'player');
        updateBattleHud();
      }, 190);

      setTimeout(() => {
        resetActorAnims(enemyActor);
        resetActorAnims(playerActor);
        if (arenaState.playerHp <= 0) {
          finishBattle(false);
        } else {
          loadNextQuestion();
        }
      }, 1150);
    }
  }

  function finishBattle(isVictory) {
    arenaState.active = false;
    arenaState.locked = true;

    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');
    if (isVictory) {
      enemyActor.classList.add('anim-ko');
    } else {
      playerActor.classList.add('anim-ko');
    }

    if (!state.data.gameStats) {
      state.data.gameStats = { fighterWins: 0, wizardWins: 0, totalGamesPlayed: 0, bestCombo: 0 };
    }
    state.data.gameStats.totalGamesPlayed = (state.data.gameStats.totalGamesPlayed || 0) + 1;
    if (arenaState.maxCombo > (state.data.gameStats.bestCombo || 0)) {
      state.data.gameStats.bestCombo = arenaState.maxCombo;
    }
    if (isVictory) {
      if (arenaState.selectedGame === 'wizard') {
        state.data.gameStats.wizardWins = (state.data.gameStats.wizardWins || 0) + 1;
      } else {
        state.data.gameStats.fighterWins = (state.data.gameStats.fighterWins || 0) + 1;
      }
      SoundSystem.playFanfare();
      if (typeof startConfetti === 'function') startConfetti();
    } else {
      SoundSystem.playDefeat();
    }
    state.saveData();

    const accuracy = arenaState.totalAnswered > 0
      ? Math.round((arenaState.correctCount / arenaState.totalAnswered) * 100)
      : 0;
    const isWizard = arenaState.selectedGame === 'wizard';

    document.getElementById('battle-result-icon').textContent = isVictory
      ? (isWizard ? '🪄🏆' : '🥊🏆')
      : '🛡️';
    document.getElementById('battle-result-title').textContent = isVictory
      ? (isWizard ? 'WIZARD VICTORY!' : 'K.O. — VÍTĚZSTVÍ!')
      : 'SOUPEŘ TENTOKRÁT VYHRÁL';
    document.getElementById('battle-result-subtitle').textContent = isVictory
      ? `Porazil/a jsi soupeře ${arenaState.opponent.name}!`
      : 'Nevadí! Procvič si slovíčka a zkus odvetu.';

    document.getElementById('battle-res-correct').textContent = `${arenaState.correctCount} / ${arenaState.totalAnswered}`;
    document.getElementById('battle-res-accuracy').textContent = `${accuracy} %`;
    document.getElementById('battle-res-combo').textContent = `${arenaState.maxCombo}x`;

    const rematchBtn = document.getElementById('btn-battle-rematch');
    const canRematch = (state.data.energy || 0) >= MINIGAME_COST;
    rematchBtn.disabled = !canRematch;
    rematchBtn.textContent = canRematch
      ? `⚔️ Hrát znovu (-${MINIGAME_COST} ⚡)`
      : `🔋 Nedostatek energie (${state.data.energy || 0}/${MINIGAME_COST} ⚡)`;

    document.getElementById('battle-result-overlay').classList.remove('hidden');
  }

  // =========================================================================
  // EVENT LISTENERS
  // =========================================================================

  document.addEventListener('DOMContentLoaded', () => {
    const openArenaIds = ['btn-open-arena', 'btn-dashboard-arena', 'btn-summary-arena'];
    openArenaIds.forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => showView('view-arena-lobby'));
      }
    });

    const btnBack = document.getElementById('btn-arena-back');
    if (btnBack) btnBack.addEventListener('click', () => showView('view-dashboard'));

    document.querySelectorAll('.game-choice-card').forEach(card => {
      card.addEventListener('click', () => {
        arenaState.selectedGame = card.getAttribute('data-game') || 'fighter';
        arenaState.selectedOpponentIdx = 0;
        renderLobby();
      });
    });

    const chapSel = document.getElementById('arena-chapter-select');
    if (chapSel) {
      chapSel.addEventListener('change', (e) => {
        arenaState.selectedChapterId = e.target.value;
        updateLobbyStartButton();
      });
    }

    document.querySelectorAll('#arena-mode-chips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#arena-mode-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        arenaState.mode = chip.getAttribute('data-arena-mode') || 'cz-en';
      });
    });

    const startBtn = document.getElementById('btn-start-arena-battle');
    if (startBtn) startBtn.addEventListener('click', startBattle);

    const audioBtn = document.getElementById('battle-audio-btn');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        if (arenaState.currentQuestion && arenaState.currentQuestion.word) {
          SoundSystem.speakEnglish(arenaState.currentQuestion.word.en);
        }
      });
    }

    const exitBtn = document.getElementById('btn-exit-battle');
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        if (!arenaState.active || confirm('Opravdu chceš ukončit rozehraný souboj?')) {
          arenaState.active = false;
          showView('view-arena-lobby');
        }
      });
    }

    const rematchBtn = document.getElementById('btn-battle-rematch');
    if (rematchBtn) rematchBtn.addEventListener('click', startBattle);

    const toLobbyBtn = document.getElementById('btn-battle-to-lobby');
    if (toLobbyBtn) toLobbyBtn.addEventListener('click', () => showView('view-arena-lobby'));

    const toDashBtn = document.getElementById('btn-battle-to-dashboard');
    if (toDashBtn) toDashBtn.addEventListener('click', () => showView('view-dashboard'));

    document.addEventListener('keydown', (e) => {
      if (state.activeView !== 'view-arena-battle' || !arenaState.active || arenaState.locked) return;
      if (e.key >= '1' && e.key <= '4') {
        const idx = parseInt(e.key, 10) - 1;
        handleAnswer(idx);
      }
    });
  });

  window.MinigameArena = {
    renderLobby,
    startBattle
  };
})();
