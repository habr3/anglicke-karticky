/**
 * MINIGAMES.JS - Herní aréna (Retro Bojovník + Kouzelná strážkyně)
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
        color: '#EF4444'
      },
      {
        id: 'cyber',
        name: 'Kyber Robo',
        tier: 'Střední • 140 HP',
        hp: 140,
        enemyDamage: 22,
        emoji: '🤖',
        color: '#06B6D4'
      },
      {
        id: 'dragon',
        name: 'Dračí Šampion',
        tier: 'Boss • 180 HP',
        hp: 180,
        enemyDamage: 25,
        emoji: '🐉',
        color: '#F59E0B'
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
        color: '#38BDF8'
      },
      {
        id: 'wraith',
        name: 'Stínový Přízrak',
        tier: 'Střední • 140 HP',
        hp: 140,
        enemyDamage: 22,
        emoji: '👻',
        color: '#A855F7'
      },
      {
        id: 'darkdragon',
        name: 'Temný Bazilišek',
        tier: 'Boss • 180 HP',
        hp: 180,
        enemyDamage: 25,
        emoji: '🐲',
        color: '#10B981'
      }
    ]
  };

  const FIGHTER_CALLOUTS = ['POW!', 'KICK!', 'JAB!', 'COMBO!', 'SMASH!'];
  const WIZARD_CALLOUTS = ['EXPELLIARMUS!', 'STUPOR!', 'LUMOS!', 'INCENDIO!', 'PROTEGO!'];

  // =========================================================================
  // SVG POSTAVY A PROSTŘEDÍ
  // =========================================================================

  function getPlayerSvg(gameType) {
    if (gameType === 'wizard') {
      return `
        <svg viewBox="0 0 120 140" class="actor-svg" aria-label="Kouzelná strážkyně">
          <!-- Plášť -->
          <path d="M34 68 L22 128 L86 128 L74 68 Z" fill="#1E1B4B" stroke="#4338CA" stroke-width="2"/>
          <!-- Šála v kouzelnických barvách -->
          <path d="M40 66 Q54 74 68 66 L72 78 Q54 84 38 78 Z" fill="#B91C1C"/>
          <rect x="44" y="69" width="6" height="9" fill="#FBBF24" rx="1"/>
          <rect x="57" y="69" width="6" height="9" fill="#FBBF24" rx="1"/>
          <path d="M58 76 L68 102 L60 105 L51 78 Z" fill="#B91C1C"/>
          <rect x="56" y="86" width="8" height="4" fill="#FBBF24" transform="rotate(-18 56 86)"/>
          <!-- Hlava a vlasy -->
          <path d="M36 46 Q34 72 42 74 L68 74 Q76 70 72 46 Z" fill="#78350F"/>
          <circle cx="54" cy="52" r="15" fill="#FDE68A"/>
          <circle cx="59" cy="50" r="2.3" fill="#1E293B"/>
          <circle cx="49" cy="50" r="2.3" fill="#1E293B"/>
          <path d="M50 58 Q54 62 59 58" stroke="#9A3412" stroke-width="2" fill="none" stroke-linecap="round"/>
          <!-- Kouzelnický klobouk -->
          <ellipse cx="54" cy="39" rx="28" ry="6" fill="#312E81" stroke="#FBBF24" stroke-width="1.5"/>
          <path d="M34 38 L52 8 L72 38 Z" fill="#312E81"/>
          <path d="M39 34 Q54 37 68 34" stroke="#FBBF24" stroke-width="3" fill="none"/>
          <text x="49" y="29" font-size="9" fill="#FDE047">★</text>
          <!-- Ruka s hůlkou -->
          <path d="M68 76 L92 66" stroke="#1E1B4B" stroke-width="8" stroke-linecap="round"/>
          <circle cx="93" cy="65" r="4.5" fill="#FDE68A"/>
          <line x1="94" y1="64" x2="114" y2="52" stroke="#92400E" stroke-width="3.5" stroke-linecap="round"/>
          <!-- Záře špičky hůlky -->
          <circle cx="114" cy="52" r="6" fill="#38BDF8" opacity="0.45" class="wand-glow"/>
          <circle cx="114" cy="52" r="3" fill="#FEF08A"/>
        </svg>
      `;
    }

    // Retro Fighter (Tekken styl)
    return `
      <svg viewBox="0 0 120 140" class="actor-svg" aria-label="Retro Bojovník">
        <!-- Nohy -->
        <path d="M44 96 L32 130 L44 130 L52 102 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
        <path d="M64 96 L78 130 L66 130 L56 102 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
        <!-- Tělo / kimono -->
        <path d="M36 58 L72 58 L70 98 L38 98 Z" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
        <path d="M46 58 L54 74 L62 58" fill="#FDBA74"/>
        <!-- Černý pásek -->
        <rect x="37" y="85" width="34" height="7" fill="#0F172A" rx="2"/>
        <path d="M54 91 L48 106 L53 108 L58 92 Z" fill="#0F172A"/>
        <!-- Hlava -->
        <circle cx="54" cy="41" r="15" fill="#FDBA74"/>
        <!-- Vlasy -->
        <path d="M39 36 Q42 22 55 24 Q67 22 69 36 L65 32 L59 35 L53 31 L46 35 Z" fill="#1E293B"/>
        <!-- Červená čelenka -->
        <rect x="39" y="32" width="30" height="5" fill="#EF4444" rx="2"/>
        <path d="M39 34 L22 41 L26 45 L40 37 Z" fill="#DC2626"/>
        <path d="M39 36 L25 48 L30 50 L41 38 Z" fill="#EF4444"/>
        <!-- Oči a výraz -->
        <rect x="57" y="39" width="5" height="2.6" fill="#0F172A" rx="1"/>
        <path d="M55 48 L63 47" stroke="#7C2D12" stroke-width="2" stroke-linecap="round"/>
        <!-- Paže + rukavice -->
        <path d="M42 66 L28 76 L44 82" stroke="#FDBA74" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle cx="48" cy="82" r="8" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
        <path d="M68 64 L88 68" stroke="#FDBA74" stroke-width="8" stroke-linecap="round"/>
        <circle cx="94" cy="68" r="9.5" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
        <circle cx="96" cy="66" r="3" fill="#FCA5A5" opacity="0.7"/>
      </svg>
    `;
  }

  function getEnemySvg(opponentId) {
    switch (opponentId) {
      case 'ninja':
        return `
          <svg viewBox="0 0 120 140" class="actor-svg" aria-label="Stínový Ninja">
            <path d="M44 96 L32 130 L44 130 L52 102 Z" fill="#1E293B"/>
            <path d="M64 96 L78 130 L66 130 L56 102 Z" fill="#1E293B"/>
            <path d="M38 58 L74 58 L72 98 L40 98 Z" fill="#0F172A" stroke="#334155" stroke-width="2"/>
            <rect x="39" y="84" width="34" height="6" fill="#EF4444" rx="2"/>
            <circle cx="56" cy="41" r="15" fill="#0F172A"/>
            <rect x="43" y="36" width="19" height="7" fill="#FDE68A" rx="3"/>
            <circle cx="49" cy="39.5" r="2.2" fill="#EF4444"/>
            <circle cx="57" cy="39.5" r="2.2" fill="#EF4444"/>
            <path d="M71 36 L92 31 L88 38 L71 40 Z" fill="#EF4444"/>
            <!-- Zbraň / pěst -->
            <path d="M42 66 L22 68" stroke="#1E293B" stroke-width="8" stroke-linecap="round"/>
            <circle cx="18" cy="68" r="8" fill="#EF4444"/>
            <line x1="72" y1="62" x2="96" y2="34" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
          </svg>
        `;
      case 'cyber':
        return `
          <svg viewBox="0 0 120 140" class="actor-svg" aria-label="Kyber Robo">
            <rect x="40" y="96" width="13" height="32" fill="#334155" rx="4"/>
            <rect x="61" y="96" width="13" height="32" fill="#334155" rx="4"/>
            <rect x="34" y="54" width="46" height="44" fill="#475569" stroke="#22D3EE" stroke-width="2.5" rx="8"/>
            <circle cx="57" cy="75" r="9" fill="#0891B2"/>
            <circle cx="57" cy="75" r="5" fill="#67E8F9"/>
            <rect x="40" y="24" width="34" height="26" fill="#334155" stroke="#22D3EE" stroke-width="2" rx="6"/>
            <rect x="43" y="33" width="22" height="7" fill="#06B6D4" rx="3"/>
            <line x1="57" y1="24" x2="57" y2="14" stroke="#22D3EE" stroke-width="3"/>
            <circle cx="57" cy="12" r="4" fill="#F43F5E"/>
            <path d="M35 66 L16 70" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>
            <circle cx="15" cy="70" r="9" fill="#06B6D4"/>
          </svg>
        `;
      case 'dragon':
        return `
          <svg viewBox="0 0 120 140" class="actor-svg" aria-label="Dračí Šampion">
            <!-- Křídla -->
            <path d="M68 60 L108 32 L100 72 L72 78 Z" fill="#991B1B" stroke="#F59E0B" stroke-width="2"/>
            <!-- Tělo -->
            <path d="M40 96 L32 130 L46 130 L52 100 Z" fill="#7F1D1D"/>
            <path d="M62 96 L78 130 L64 130 L56 100 Z" fill="#7F1D1D"/>
            <path d="M34 56 L76 56 L72 98 L38 98 Z" fill="#B91C1C" stroke="#FBBF24" stroke-width="2"/>
            <path d="M46 60 L64 60 L60 94 L50 94 Z" fill="#F59E0B" opacity="0.85"/>
            <!-- Hlava a rohy -->
            <path d="M44 28 L34 10 L50 24 Z" fill="#FBBF24"/>
            <path d="M66 28 L78 10 L62 24 Z" fill="#FBBF24"/>
            <circle cx="55" cy="40" r="16" fill="#991B1B"/>
            <circle cx="47" cy="39" r="3" fill="#FDE047"/>
            <circle cx="57" cy="39" r="3" fill="#FDE047"/>
            <path d="M36 66 L14 66" stroke="#B91C1C" stroke-width="9" stroke-linecap="round"/>
            <circle cx="14" cy="66" r="10" fill="#F59E0B"/>
          </svg>
        `;
      case 'pixie':
        return `
          <svg viewBox="0 0 120 140" class="actor-svg" aria-label="Zlobivý Skřítek">
            <!-- Křidélka -->
            <ellipse cx="78" cy="54" rx="22" ry="10" fill="#BAE6FD" opacity="0.7" transform="rotate(-24 78 54)"/>
            <ellipse cx="82" cy="70" rx="16" ry="8" fill="#E0F2FE" opacity="0.65" transform="rotate(15 82 70)"/>
            <!-- Tělo -->
            <ellipse cx="56" cy="76" rx="16" ry="22" fill="#0284C7"/>
            <!-- Uši -->
            <path d="M42 44 L24 34 L40 52 Z" fill="#38BDF8"/>
            <path d="M68 44 L86 34 L70 52 Z" fill="#38BDF8"/>
            <circle cx="55" cy="48" r="16" fill="#38BDF8"/>
            <circle cx="48" cy="47" r="3.2" fill="#FEF08A"/>
            <circle cx="59" cy="47" r="3.2" fill="#FEF08A"/>
            <path d="M46 56 Q54 62 61 55" stroke="#0C4A6E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <circle cx="24" cy="66" r="7" fill="#7DD3FC" opacity="0.8"/>
          </svg>
        `;
      case 'wraith':
        return `
          <svg viewBox="0 0 120 140" class="actor-svg" aria-label="Stínový Přízrak">
            <!-- Stínový plášť -->
            <path d="M56 20 Q82 24 84 62 L92 126 Q76 112 66 128 Q56 112 44 128 Q34 114 24 124 L30 62 Q32 24 56 20 Z" fill="#1E1B4B" stroke="#7C3AED" stroke-width="2"/>
            <!-- Kapuce -->
            <ellipse cx="52" cy="46" rx="14" ry="17" fill="#020617"/>
            <!-- Zářící oči -->
            <circle cx="47" cy="44" r="3" fill="#C084FC"/>
            <circle cx="56" cy="44" r="3" fill="#C084FC"/>
            <!-- Kouzelná aura -->
            <circle cx="22" cy="70" r="10" fill="#9333EA" opacity="0.5"/>
            <circle cx="22" cy="70" r="5" fill="#E9D5FF"/>
          </svg>
        `;
      case 'darkdragon':
      default:
        return `
          <svg viewBox="0 0 120 140" class="actor-svg" aria-label="Temný Bazilišek">
            <!-- Křídlo / hřeben -->
            <path d="M64 46 L104 22 L94 64 L72 72 Z" fill="#065F46" stroke="#34D399" stroke-width="2"/>
            <!-- Hadí / dračí tělo -->
            <path d="M42 126 Q32 96 54 84 Q76 72 62 46" stroke="#059669" stroke-width="22" fill="none" stroke-linecap="round"/>
            <path d="M44 126 Q36 98 54 86 Q72 74 60 50" stroke="#34D399" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.6"/>
            <!-- Hlava -->
            <ellipse cx="48" cy="42" rx="20" ry="15" fill="#047857" stroke="#6EE7B7" stroke-width="2"/>
            <path d="M54 28 L68 14 L64 32 Z" fill="#FBBF24"/>
            <circle cx="40" cy="40" r="3.5" fill="#FDE047"/>
            <circle cx="40" cy="40" r="1.5" fill="#0F172A"/>
            <path d="M28 48 L16 52 L22 55 L14 58" stroke="#F43F5E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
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
        <div class="wizard-candle c1">🕯️</div>
        <div class="wizard-candle c2">🕯️</div>
        <div class="wizard-candle c3">🕯️</div>
        <div class="wizard-arch"></div>
      `;
    } else {
      bg.innerHTML = `
        <div class="fighter-sun"></div>
        <div class="fighter-grid-lines"></div>
        <div class="fighter-spotlight"></div>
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

    // Aktivní souboj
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

    // Nastavit téma arény
    const shell = document.getElementById('arena-battle-shell');
    if (shell) {
      shell.classList.toggle('theme-fighter', arenaState.selectedGame === 'fighter');
      shell.classList.toggle('theme-wizard', arenaState.selectedGame === 'wizard');
    }

    const isWizard = arenaState.selectedGame === 'wizard';
    document.getElementById('battle-stage-title').textContent = isWizard
      ? '✨ KOUZELNICKÝ SOUBOJ'
      : '🥊 RETRO ARÉNA';
    document.getElementById('hud-player-name').textContent = isWizard ? 'STRÁŽKYNĚ' : 'BOJOVNÍK';
    document.getElementById('hud-enemy-name').textContent = opponent.name.toUpperCase();
    document.getElementById('hud-enemy-tier').textContent = opponent.tier;
    document.getElementById('hud-vs-badge').textContent = isWizard ? '🪄' : 'VS';
    document.getElementById('special-bar-label').textContent = isWizard ? 'PATRONUS' : 'SUPER';

    // Vykreslit pozadí a postavy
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

    // Vybrat 3 unikátní distraktory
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

    dirBadge.textContent = q.dir === 'cz-en' ? '🇨🇿 ➔ 🇬🇧 Přelož anglicky' : '🇬🇧 ➔ 🇨🇿 Přelož česky';
    promptEl.textContent = q.promptText;
    audioBtn.classList.toggle('hidden', q.dir !== 'en-cz');

    const letters = ['A', 'B', 'C', 'D'];
    grid.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'battle-option-btn';
      btn.setAttribute('data-opt-idx', String(idx));
      btn.innerHTML = `
        <span class="opt-key">${letters[idx]}</span>
        <span class="opt-text">${escapeHtml(opt.text)}</span>
      `;
      btn.addEventListener('click', () => handleAnswer(idx));
      grid.appendChild(btn);
    });
  }

  function spawnVfx(text, type, side) {
    const layer = document.getElementById('battle-vfx-layer');
    if (!layer) return;

    const el = document.createElement('div');
    el.className = `vfx-float vfx-${type} vfx-side-${side}`;
    el.textContent = text;
    layer.appendChild(el);

    setTimeout(() => {
      el.remove();
    }, 950);
  }

  function fireProjectile(isSuper, isWizard, fromEnemy = false) {
    const proj = document.getElementById('battle-projectile');
    if (!proj) return;
    proj.className = 'battle-projectile';
    proj.textContent = isWizard
      ? (isSuper ? '🦌✨' : '✨')
      : (isSuper ? '🔥⚡' : '💥');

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

  function handleAnswer(optionIdx) {
    if (!arenaState.active || arenaState.locked || !arenaState.currentQuestion) return;
    arenaState.locked = true;

    const q = arenaState.currentQuestion;
    const chosen = q.options[optionIdx];
    const buttons = document.querySelectorAll('#battle-options-grid .battle-option-btn');
    const isWizard = arenaState.selectedGame === 'wizard';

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

      if (isSuper) {
        arenaState.specialCharge = 0;
        if (isWizard) SoundSystem.playSuperSpell();
        else SoundSystem.playSuperHit();
      } else {
        if (isWizard) SoundSystem.playSpell();
        else SoundSystem.playPunch();
      }

      // Animace útoku hráče
      playerActor.classList.remove('anim-attack', 'anim-super', 'anim-hurt');
      void playerActor.offsetWidth;
      playerActor.classList.add(isSuper ? 'anim-super' : 'anim-attack');

      if (isWizard || isSuper) {
        fireProjectile(isSuper, isWizard, false);
      }

      setTimeout(() => {
        arenaState.enemyHp = Math.max(0, arenaState.enemyHp - damage);
        enemyActor.classList.remove('anim-hurt');
        void enemyActor.offsetWidth;
        enemyActor.classList.add('anim-hurt');
        triggerStageShake(isSuper);

        const calloutList = isWizard ? WIZARD_CALLOUTS : FIGHTER_CALLOUTS;
        const callout = isSuper
          ? (isWizard ? '✨ EXPECTO PATRONUM!' : '⚡ DRAGON PUNCH!')
          : calloutList[Math.floor(Math.random() * calloutList.length)];

        spawnVfx(callout, isSuper ? 'super' : 'callout', 'center');
        spawnVfx(`-${damage} HP`, isSuper ? 'super-dmg' : 'dmg', 'enemy');
        updateBattleHud();
      }, 170);

      setTimeout(() => {
        playerActor.classList.remove('anim-attack', 'anim-super');
        enemyActor.classList.remove('anim-hurt');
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

      enemyActor.classList.remove('anim-enemy-attack', 'anim-hurt');
      void enemyActor.offsetWidth;
      enemyActor.classList.add('anim-enemy-attack');
      fireProjectile(false, isWizard, true);

      setTimeout(() => {
        arenaState.playerHp = Math.max(0, arenaState.playerHp - arenaState.enemyDamage);
        playerActor.classList.remove('anim-hurt');
        void playerActor.offsetWidth;
        playerActor.classList.add('anim-hurt');
        triggerStageShake(false);

        spawnVfx(`-${arenaState.enemyDamage} HP`, 'player-dmg', 'player');
        updateBattleHud();
      }, 190);

      setTimeout(() => {
        enemyActor.classList.remove('anim-enemy-attack');
        playerActor.classList.remove('anim-hurt');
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
      ? (isWizard ? '✨🏆' : '🥊🏆')
      : '🛡️';
    document.getElementById('battle-result-title').textContent = isVictory
      ? (isWizard ? 'KOUZLO ZVÍTĚZILO!' : 'K.O. — VÍTĚZSTVÍ!')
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
    // Otevření Herní arény z hlavičky, dashboardu i souhrnu lekce
    const openArenaIds = ['btn-open-arena', 'btn-dashboard-arena', 'btn-summary-arena'];
    openArenaIds.forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => showView('view-arena-lobby'));
      }
    });

    const btnBack = document.getElementById('btn-arena-back');
    if (btnBack) btnBack.addEventListener('click', () => showView('view-dashboard'));

    // Výběr hry (Bojovník vs. Kouzelná strážkyně)
    document.querySelectorAll('.game-choice-card').forEach(card => {
      card.addEventListener('click', () => {
        arenaState.selectedGame = card.getAttribute('data-game') || 'fighter';
        arenaState.selectedOpponentIdx = 0;
        renderLobby();
      });
    });

    // Výběr kapitoly
    const chapSel = document.getElementById('arena-chapter-select');
    if (chapSel) {
      chapSel.addEventListener('change', (e) => {
        arenaState.selectedChapterId = e.target.value;
        updateLobbyStartButton();
      });
    }

    // Výběr směru překladu
    document.querySelectorAll('#arena-mode-chips .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('#arena-mode-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        arenaState.mode = chip.getAttribute('data-arena-mode') || 'cz-en';
      });
    });

    // Spustit souboj
    const startBtn = document.getElementById('btn-start-arena-battle');
    if (startBtn) startBtn.addEventListener('click', startBattle);

    // Zvuk anglického slova v kvízu
    const audioBtn = document.getElementById('battle-audio-btn');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        if (arenaState.currentQuestion && arenaState.currentQuestion.word) {
          SoundSystem.speakEnglish(arenaState.currentQuestion.word.en);
        }
      });
    }

    // Konec souboje předčasně
    const exitBtn = document.getElementById('btn-exit-battle');
    if (exitBtn) {
      exitBtn.addEventListener('click', () => {
        if (!arenaState.active || confirm('Opravdu chceš ukončit rozehraný souboj?')) {
          arenaState.active = false;
          showView('view-arena-lobby');
        }
      });
    }

    // Tlačítka v overlay po konci souboje
    const rematchBtn = document.getElementById('btn-battle-rematch');
    if (rematchBtn) rematchBtn.addEventListener('click', startBattle);

    const toLobbyBtn = document.getElementById('btn-battle-to-lobby');
    if (toLobbyBtn) toLobbyBtn.addEventListener('click', () => showView('view-arena-lobby'));

    const toDashBtn = document.getElementById('btn-battle-to-dashboard');
    if (toDashBtn) toDashBtn.addEventListener('click', () => showView('view-dashboard'));

    // Klávesové zkratky 1-4 pro odpovědi v souboji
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
