/**
 * MINIGAMES.JS - Herní aréna (Street Fighter [Pixel Art] + Wizard Fighter [2D Cartoon])
 * Datově řízený engine se sprity, přepínáním póz, bohatými komby a HTML5 Canvas VFX.
 */

(function () {
  // =========================================================================
  // 1. DATOVÁ KONFIGURACE MINIHER (snadno rozšiřitelné o další hry)
  // =========================================================================

  const GAME_CONFIGS = {
    fighter: {
      id: 'fighter',
      title: '🥊 STREET FIGHTER',
      playerName: 'FIGHTER',
      vsBadge: 'VS',
      specialLabel: 'HADOUKEN',
      victoryIcon: '🥊🏆',
      victoryTitle: 'K.O. — VÍTĚZSTVÍ!',
      themeClass: 'theme-fighter',
      pixelArt: true,
      backgroundImage: 'assets/fighter/bg.jpg',
      playerSprites: {
        idle: 'assets/fighter/player_idle.png',
        punch: 'assets/fighter/player_punch.png',
        kick: 'assets/fighter/player_kick.png'
      },
      opponents: [
        {
          id: 'ninja',
          name: 'Stínový Ninja',
          tier: 'Lehký • 120 HP',
          hp: 120,
          enemyDamage: 14,
          emoji: '🥷',
          sprite: 'assets/fighter/enemy_ninja.png',
          attackStyle: 'slash',
          attackColor: '#F43F5E'
        },
        {
          id: 'cyber',
          name: 'Kyber Robo',
          tier: 'Střední • 180 HP',
          hp: 180,
          enemyDamage: 17,
          emoji: '🤖',
          sprite: 'assets/fighter/enemy_cyber.png',
          attackStyle: 'lightning',
          attackColor: '#22D3EE'
        },
        {
          id: 'dragon',
          name: 'Dračí Šampion',
          tier: 'Boss • 240 HP',
          hp: 240,
          enemyDamage: 20,
          emoji: '🐉',
          sprite: 'assets/fighter/enemy_dragon.png',
          attackStyle: 'fireball',
          attackColor: '#F97316'
        }
      ]
    },
    wizard: {
      id: 'wizard',
      title: '🪄 WIZARD FIGHTER',
      playerName: 'WIZARD',
      vsBadge: '🪄',
      specialLabel: 'PATRONUS',
      victoryIcon: '🪄🏆',
      victoryTitle: 'WIZARD VICTORY!',
      themeClass: 'theme-wizard',
      pixelArt: false,
      backgroundImage: null,
      playerSprites: {
        idle: 'assets/wizard/player_idle.png',
        cast: 'assets/wizard/player_idle.png'
      },
      opponents: [
        {
          id: 'pixie',
          name: 'Zlobivý Skřítek',
          tier: 'Lehký • 120 HP',
          hp: 120,
          enemyDamage: 14,
          emoji: '🧚',
          sprite: 'assets/wizard/enemy_pixie.png',
          attackStyle: 'lightning',
          attackColor: '#38BDF8'
        },
        {
          id: 'wraith',
          name: 'Stínový Přízrak',
          tier: 'Střední • 180 HP',
          hp: 180,
          enemyDamage: 17,
          emoji: '👻',
          sprite: 'assets/wizard/enemy_wraith.png',
          attackStyle: 'orb',
          attackColor: '#A855F7'
        },
        {
          id: 'darkdragon',
          name: 'Temný Bazilišek',
          tier: 'Boss • 240 HP',
          hp: 240,
          enemyDamage: 20,
          emoji: '🐲',
          sprite: 'assets/wizard/enemy_basilisk.png',
          attackStyle: 'fireball',
          attackColor: '#F59E0B'
        }
      ]
    }
  };

  // Bohatá choreografie pohybů pro Street Fighter (ruce, nohy, salta, komba!)
  const FIGHTER_MOVES = [
    {
      name: 'DOUBLE JAB!',
      pose: 'punch',
      anim: 'anim-sf-double-jab',
      doubleHit: true,
      vfx: 'slash',
      colors: ['#FDE047', '#F97316', '#FFFFFF']
    },
    {
      name: 'SHORYUKEN!',
      pose: 'punch',
      anim: 'anim-sf-uppercut',
      doubleHit: false,
      vfx: 'uppercut',
      colors: ['#F97316', '#FDE047', '#EF4444']
    },
    {
      name: 'ROUNDHOUSE KICK!',
      pose: 'kick',
      anim: 'anim-sf-roundhouse',
      doubleHit: false,
      vfx: 'kick-arc',
      colors: ['#38BDF8', '#FFFFFF', '#FDE047']
    },
    {
      name: 'FLYING KICK!',
      pose: 'kick',
      anim: 'anim-sf-flying-kick',
      doubleHit: false,
      vfx: 'kick-arc',
      colors: ['#FDE047', '#38BDF8', '#FFFFFF']
    },
    {
      name: 'SALTO KICK!',
      pose: 'kick',
      anim: 'anim-sf-somersault',
      doubleHit: false,
      vfx: 'shockwave',
      colors: ['#FB923C', '#FDE047', '#F43F5E']
    },
    {
      name: 'TORNADO COMBO!',
      pose: 'kick',
      secondPose: 'punch',
      anim: 'anim-sf-tornado-combo',
      doubleHit: true,
      vfx: 'slash',
      colors: ['#F43F5E', '#FDE047', '#38BDF8']
    }
  ];

  // Kouzla pro Wizard Fighter
  const WIZARD_SPELLS = [
    {
      name: 'EXPELLIARMUS!',
      anim: 'anim-wiz-cast',
      vfx: 'lightning',
      colors: ['#F87171', '#FDE047', '#FFFFFF']
    },
    {
      name: 'STUPOR!',
      anim: 'anim-wiz-cast',
      vfx: 'orb',
      colors: ['#F43F5E', '#FB7185', '#FDE047']
    },
    {
      name: 'LUMOS MAXIMA!',
      anim: 'anim-wiz-leap',
      vfx: 'starburst',
      colors: ['#FEF08A', '#FBBF24', '#FFFFFF']
    },
    {
      name: 'INCENDIO!',
      anim: 'anim-wiz-cast',
      vfx: 'fireball',
      colors: ['#F97316', '#FDE047', '#EF4444']
    }
  ];

  // =========================================================================
  // 2. HTML5 CANVAS 60 FPS VFX ENGINE (blesky, Hadouken, Patronus, částice)
  // =========================================================================

  const BattleVfxCanvas = {
    canvas: null,
    ctx: null,
    width: 400,
    height: 165,
    rafId: null,
    particles: [],
    rings: [],
    bolts: [],
    orbs: [],
    arcs: [],

    init() {
      this.canvas = document.getElementById('battle-vfx-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
    },

    resize() {
      if (!this.canvas) return;
      const stage = document.getElementById('battle-stage');
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width || 400));
      const h = Math.max(140, Math.round(rect.height || 165));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      if (this.ctx) {
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    },

    startLoop() {
      if (this.rafId) return;
      const tick = () => {
        this.updateAndDraw();
        if (
          this.particles.length > 0 ||
          this.rings.length > 0 ||
          this.bolts.length > 0 ||
          this.orbs.length > 0 ||
          this.arcs.length > 0
        ) {
          this.rafId = requestAnimationFrame(tick);
        } else {
          this.rafId = null;
          if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
        }
      };
      this.rafId = requestAnimationFrame(tick);
    },

    clear() {
      this.particles = [];
      this.rings = [];
      this.bolts = [];
      this.orbs = [];
      this.arcs = [];
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
    },

    spawnSparks(xPct, yPct, colors, count = 22, power = 1) {
      this.resize();
      const cx = this.width * xPct;
      const cy = this.height * yPct;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = (2.2 + Math.random() * 5.2) * power;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          r: (2 + Math.random() * 3.5) * power,
          color: colors[i % colors.length],
          life: 1,
          decay: 0.028 + Math.random() * 0.025,
          gravity: 0.14,
          star: Math.random() > 0.55
        });
      }
      this.startLoop();
    },

    spawnShockwave(xPct, yPct, color, maxR = 54) {
      this.resize();
      this.rings.push({
        x: this.width * xPct,
        y: this.height * yPct,
        r: 8,
        maxR,
        color,
        life: 1
      });
      this.startLoop();
    },

    spawnLightning(fromEnemy, color = '#FDE047', coreColor = '#FFFFFF', thickness = 3.5) {
      this.resize();
      const x1 = fromEnemy ? this.width * 0.74 : this.width * 0.26;
      const x2 = fromEnemy ? this.width * 0.24 : this.width * 0.76;
      const y1 = this.height * 0.48;
      const y2 = this.height * 0.46;

      const segments = 10;
      const pts = [];
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const jitter = i === 0 || i === segments ? 0 : (Math.random() - 0.5) * 28;
        pts.push({
          x: x1 + (x2 - x1) * t,
          y: y1 + (y2 - y1) * t + jitter
        });
      }
      this.bolts.push({ pts, color, coreColor, thickness, life: 1 });
      this.startLoop();
    },

    spawnOrb(fromEnemy, color, coreColor, radius = 15, isSuper = false) {
      this.resize();
      const startX = fromEnemy ? this.width * 0.72 : this.width * 0.27;
      const endX = fromEnemy ? this.width * 0.24 : this.width * 0.76;
      const y = this.height * 0.48;
      this.orbs.push({
        x: startX,
        startX,
        endX,
        y,
        t: 0,
        speed: isSuper ? 0.055 : 0.075,
        radius,
        color,
        coreColor,
        isSuper
      });
      this.startLoop();
    },

    spawnSlashArc(xPct, yPct, color, isUppercut = false) {
      this.resize();
      this.arcs.push({
        x: this.width * xPct,
        y: this.height * yPct,
        r: isUppercut ? 46 : 38,
        startAngle: isUppercut ? Math.PI * 0.7 : -Math.PI * 0.65,
        endAngle: isUppercut ? -Math.PI * 0.35 : Math.PI * 0.45,
        color,
        life: 1
      });
      this.startLoop();
    },

    updateAndDraw() {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.width, this.height);

      // 1. Shockwave rings
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const ring = this.rings[i];
        ring.r += (ring.maxR - ring.r) * 0.22;
        ring.life -= 0.065;
        if (ring.life <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.life);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 4 * ring.life;
        ctx.shadowColor = ring.color;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Martial arts slash arcs
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        const a = this.arcs[i];
        a.r += 2.2;
        a.life -= 0.07;
        if (a.life <= 0) {
          this.arcs.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, a.life);
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 9 * a.life;
        ctx.lineCap = 'round';
        ctx.shadowColor = a.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, a.startAngle, a.endAngle);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Lightning bolts
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const b = this.bolts[i];
        b.life -= 0.065;
        if (b.life <= 0) {
          this.bolts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, b.life);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.thickness * 2.4;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        b.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.stroke();

        ctx.strokeStyle = b.coreColor;
        ctx.lineWidth = b.thickness * 0.9;
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Moving energy orbs (Hadouken / Patronus / Fireball)
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.t += o.speed;
        if (o.t >= 1) {
          this.orbs.splice(i, 1);
          continue;
        }
        o.x = o.startX + (o.endX - o.startX) * o.t;
        const dir = o.endX > o.startX ? 1 : -1;

        // Trailing sparks
        if (Math.random() > 0.25) {
          this.particles.push({
            x: o.x - dir * o.radius * 0.6,
            y: o.y + (Math.random() - 0.5) * o.radius,
            vx: -dir * (1.5 + Math.random() * 2),
            vy: (Math.random() - 0.5) * 1.8,
            r: 2 + Math.random() * 2.5,
            color: o.color,
            life: 0.85,
            decay: 0.055,
            gravity: 0,
            star: o.isSuper
          });
        }

        ctx.save();
        // Glowing tail
        const grad = ctx.createLinearGradient(o.x - dir * (o.isSuper ? 78 : 42), o.y, o.x + dir * o.radius, o.y);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.65, o.color);
        grad.addColorStop(1, o.coreColor);
        ctx.fillStyle = grad;
        ctx.shadowColor = o.color;
        ctx.shadowBlur = o.isSuper ? 26 : 16;
        ctx.beginPath();
        ctx.ellipse(o.x - dir * (o.isSuper ? 18 : 10), o.y, o.isSuper ? 44 : 24, o.radius * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Bright core
        ctx.fillStyle = o.coreColor;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.radius * 0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.96;
        p.life -= p.decay;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        if (p.star) {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.life * 4);
          ctx.fillRect(-p.r, -p.r * 0.35, p.r * 2, p.r * 0.7);
          ctx.fillRect(-p.r * 0.35, -p.r, p.r * 0.7, p.r * 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  };

  // =========================================================================
  // 3. PŘEDNAČÍTÁNÍ OBRÁZKŮ A VYKRESLENÍ SCÉNY
  // =========================================================================

  const preloadedSet = new Set();
  function preloadGameAssets(gameId) {
    const cfg = GAME_CONFIGS[gameId];
    if (!cfg) return;
    const urls = [];
    if (cfg.backgroundImage) urls.push(cfg.backgroundImage);
    Object.values(cfg.playerSprites || {}).forEach(u => urls.push(u));
    (cfg.opponents || []).forEach(o => { if (o.sprite) urls.push(o.sprite); });
    urls.forEach(url => {
      if (!preloadedSet.has(url)) {
        preloadedSet.add(url);
        const im = new Image();
        im.src = url;
      }
    });
  }

  function renderStageBackground(gameType) {
    const bg = document.getElementById('battle-bg-layer');
    if (!bg) return;
    const cfg = GAME_CONFIGS[gameType];

    if (cfg && cfg.backgroundImage) {
      bg.innerHTML = `
        <img src="${cfg.backgroundImage}" alt="" class="stage-bg-img${cfg.pixelArt ? ' is-pixel-art' : ''}">
        <div class="stage-bg-vignette"></div>
      `;
    } else {
      // Wizard Fighter 2D Cartoon hradní síň (vrstvená ilustrovaná scéna)
      bg.innerHTML = `
        <div class="wizard-stars"></div>
        <div class="wizard-moon"></div>
        <div class="wizard-castle-pillars"></div>
        <div class="wizard-arches"></div>
        <div class="wizard-candle c1">🕯️</div>
        <div class="wizard-candle c2">🕯️</div>
        <div class="wizard-candle c3">🕯️</div>
        <div class="wizard-candle c4">🕯️</div>
        <div class="wizard-dust d1">✦</div>
        <div class="wizard-dust d2">✨</div>
        <div class="wizard-dust d3">✦</div>
      `;
    }
  }

  function setPlayerPose(poseKey) {
    const cfg = GAME_CONFIGS[arenaState.selectedGame];
    const imgEl = document.getElementById('battle-player-sprite');
    if (!cfg || !imgEl) return;
    const src = cfg.playerSprites[poseKey] || cfg.playerSprites.idle;
    if (src && imgEl.getAttribute('src') !== src) {
      imgEl.setAttribute('src', src);
    }
  }

  // =========================================================================
  // 4. STAV MINIHRY
  // =========================================================================

  const arenaState = {
    selectedGame: 'fighter',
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
    specialCharge: 0,
    correctCount: 0,
    totalAnswered: 0,
    lastMoveIdx: -1,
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
  // 5. LOBBY (VÝBĚR MINIHRY)
  // =========================================================================

  function renderOpponentsGrid() {
    const grid = document.getElementById('arena-opponent-grid');
    if (!grid) return;
    const cfg = GAME_CONFIGS[arenaState.selectedGame] || GAME_CONFIGS.fighter;
    const list = cfg.opponents;
    if (arenaState.selectedOpponentIdx >= list.length) {
      arenaState.selectedOpponentIdx = 0;
    }

    grid.innerHTML = '';
    list.forEach((opp, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `opponent-card${idx === arenaState.selectedOpponentIdx ? ' active' : ''}`;
      btn.innerHTML = `
        <img src="${opp.sprite}" alt="${escapeHtml(opp.name)}" class="opponent-thumb${cfg.pixelArt ? ' is-pixel-art' : ''}">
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
        opt.textContent = `${ch.icon || ch.emoji || '📘'} ${ch.title} (${count} slovíček)`;
        sel.appendChild(opt);
      }
    });

    const hasPrev = Array.from(sel.options).some(o => o.value === prevValue);
    sel.value = hasPrev ? prevValue : 'all';
    arenaState.selectedChapterId = sel.value;

    renderArenaChapterSelect(sel);
  }

  function renderArenaChapterSelect(sel) {
    if (!sel || !sel.parentNode) return;
    sel.classList.add('hidden');

    let wrap = sel.parentNode.querySelector(`.custom-select-wrap[data-for="${sel.id}"]`);
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'custom-select-wrap';
      wrap.setAttribute('data-for', sel.id);
      sel.parentNode.insertBefore(wrap, sel.nextSibling);
    }

    wrap.classList.remove('open');
    wrap.innerHTML = '';

    const options = Array.from(sel.options);
    const selectedOpt = options.find(o => o.value === sel.value) || options[0];

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'custom-select-trigger';
    trigger.innerHTML = `
      <span class="custom-select-label">${escapeHtml(selectedOpt ? selectedOpt.textContent : 'Všechny kapitoly')}</span>
      <span class="custom-select-arrow">▼</span>
    `;

    const menu = document.createElement('div');
    menu.className = 'custom-select-menu hidden';

    options.forEach(opt => {
      const item = document.createElement('button');
      item.type = 'button';
      const isSelected = opt.value === sel.value;
      item.className = `custom-select-option${isSelected ? ' selected' : ''}`;
      item.innerHTML = `
        <span>${escapeHtml(opt.textContent)}</span>
        <span class="custom-select-check">${isSelected ? '✓' : ''}</span>
      `;
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        sel.value = opt.value;
        arenaState.selectedChapterId = opt.value;
        renderArenaChapterSelect(sel);
        updateLobbyStartButton();
      });
      menu.appendChild(item);
    });

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrap.classList.contains('open');
      document.querySelectorAll('.custom-select-wrap.open').forEach(other => {
        other.classList.remove('open');
        const otherMenu = other.querySelector('.custom-select-menu');
        if (otherMenu) otherMenu.classList.add('hidden');
      });
      if (!isOpen) {
        wrap.classList.add('open');
        menu.classList.remove('hidden');
      }
    });

    wrap.appendChild(trigger);
    wrap.appendChild(menu);
  }

  function renderLobby() {
    updateHeaderStats();
    preloadGameAssets('fighter');
    preloadGameAssets('wizard');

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
  // 6. SPUŠTĚNÍ A PRŮBĚH SOUBOJE
  // =========================================================================

  function startBattle() {
    const chapSel = document.getElementById('arena-chapter-select');
    if (chapSel && chapSel.value) {
      arenaState.selectedChapterId = chapSel.value;
    }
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

    const cfg = GAME_CONFIGS[arenaState.selectedGame] || GAME_CONFIGS.fighter;
    const opponent = cfg.opponents[arenaState.selectedOpponentIdx] || cfg.opponents[0];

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
    arenaState.lastMoveIdx = -1;
    arenaState.allWordsPool = allWords;
    arenaState.wordPool = shuffleArray(sourceWords);
    arenaState.poolCursor = 0;

    const shell = document.getElementById('arena-battle-shell');
    if (shell) {
      shell.classList.toggle('theme-fighter', cfg.id === 'fighter');
      shell.classList.toggle('theme-wizard', cfg.id === 'wizard');
    }

    document.getElementById('battle-stage-title').textContent = cfg.title;
    document.getElementById('hud-player-name').textContent = cfg.playerName;
    document.getElementById('hud-enemy-name').textContent = opponent.name.toUpperCase();
    document.getElementById('hud-enemy-tier').textContent = opponent.tier;
    document.getElementById('hud-vs-badge').textContent = cfg.vsBadge;
    document.getElementById('special-bar-label').textContent = cfg.specialLabel;

    renderStageBackground(cfg.id);

    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');
    playerActor.className = 'battle-actor actor-player';
    enemyActor.className = 'battle-actor actor-enemy';

    const pxCls = cfg.pixelArt ? ' is-pixel-art' : '';
    playerActor.innerHTML = `
      <div class="actor-ground-shadow"></div>
      <div class="actor-aura-glow"></div>
      <img id="battle-player-sprite" src="${cfg.playerSprites.idle}" alt="${cfg.playerName}" class="actor-sprite-img${pxCls}">
    `;
    enemyActor.innerHTML = `
      <div class="actor-ground-shadow"></div>
      <img id="battle-enemy-sprite" src="${opponent.sprite}" alt="${escapeHtml(opponent.name)}" class="actor-sprite-img${pxCls}">
    `;

    document.getElementById('battle-result-overlay').classList.add('hidden');
    document.getElementById('battle-vfx-layer').innerHTML = '';

    updateBattleHud();
    showView('view-arena-battle');
    BattleVfxCanvas.init();
    BattleVfxCanvas.clear();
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

    // Nejprve bereme 3 špatné možnosti ze stejné zvolené kapitoly; pokud má kapitola < 4 slovíčka, doplníme z ostatních kapitol
    const primaryCandidates = shuffleArray(arenaState.wordPool);
    const fallbackCandidates = shuffleArray(arenaState.allWordsPool);
    const distractors = [];
    const seen = new Set([normCorrect]);

    const collectFrom = (list) => {
      for (let i = 0; i < list.length && distractors.length < 3; i++) {
        const candidateText = dir === 'cz-en' ? list[i].en : list[i].cz;
        const norm = candidateText.toLowerCase().trim();
        if (!seen.has(norm) && candidateText.length > 0) {
          seen.add(norm);
          distractors.push(candidateText);
        }
      }
    };

    collectFrom(primaryCandidates);
    if (distractors.length < 3) {
      collectFrom(fallbackCandidates);
    }

    const options = shuffleArray([
      { text: correctText, isCorrect: true },
      ...distractors.map(t => ({ text: t, isCorrect: false }))
    ]);

    return { word, dir, promptText, correctText, options };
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
  // 7. VIZUÁLNÍ EFEKTY A CHOREOGRAFIE ÚTOKŮ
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

  function triggerStageFlash(flashClass) {
    const flash = document.getElementById('battle-flash-layer');
    if (!flash) return;
    flash.className = 'battle-flash-layer';
    void flash.offsetWidth;
    flash.classList.add(flashClass);
    setTimeout(() => { flash.className = 'battle-flash-layer'; }, 360);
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

  const ALL_ACTOR_ANIMS = [
    'anim-sf-double-jab', 'anim-sf-uppercut', 'anim-sf-roundhouse',
    'anim-sf-flying-kick', 'anim-sf-somersault', 'anim-sf-tornado-combo',
    'anim-wiz-cast', 'anim-wiz-leap', 'anim-super', 'anim-enemy-attack',
    'anim-hurt', 'anim-ko', 'anim-ko-collapse', 'anim-ko-explode', 'anim-victory-hop'
  ];

  function resetActorAnims(actor) {
    actor.classList.remove(...ALL_ACTOR_ANIMS);
  }

  function pickNonRepeatingMove(pool) {
    let idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === arenaState.lastMoveIdx) {
      idx = (idx + 1) % pool.length;
    }
    arenaState.lastMoveIdx = idx;
    return pool[idx];
  }

  function handleAnswer(optionIdx) {
    if (!arenaState.active || arenaState.locked || !arenaState.currentQuestion) return;
    arenaState.locked = true;

    const q = arenaState.currentQuestion;
    const chosen = q.options[optionIdx];
    const buttons = document.querySelectorAll('#battle-options-grid .battle-option-btn');
    const isWizard = arenaState.selectedGame === 'wizard';

    const audioBtn = document.getElementById('battle-audio-btn');
    if (audioBtn) audioBtn.classList.remove('hidden');

    arenaState.totalAnswered += 1;

    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');

    const CORRECT_ACTION_DELAY = 480; // pauza na ověření správné odpovědi před útokem
    const WRONG_ACTION_DELAY = 650;   // o chvilku delší pauza na přečtení správného překladu

    if (chosen && chosen.isCorrect) {
      arenaState.correctCount += 1;
      arenaState.combo += 1;
      if (arenaState.combo > arenaState.maxCombo) arenaState.maxCombo = arenaState.combo;
      arenaState.specialCharge += 1;

      if (buttons[optionIdx]) buttons[optionIdx].classList.add('is-correct');
      SoundSystem.playGood();

      const isSuper = arenaState.specialCharge >= 3;
      const damage = isSuper ? 20 : Math.min(14, 10 + (arenaState.combo - 1));
      if (isSuper) arenaState.specialCharge = 0;

      setTimeout(() => {
        if (!arenaState.active) return;

        if (isSuper) {
          if (isWizard) SoundSystem.playSuperSpell();
          else SoundSystem.playSuperHit();

          resetActorAnims(playerActor);
          void playerActor.offsetWidth;
          if (!isWizard) setPlayerPose('punch');
          playerActor.classList.add('anim-super');

          if (isWizard) {
            BattleVfxCanvas.spawnOrb(false, '#38BDF8', '#FFFFFF', 22, true);
            BattleVfxCanvas.spawnLightning(false, '#BAE6FD', '#FFFFFF', 4.5);
            triggerStageFlash('flash-patronus');
          } else {
            BattleVfxCanvas.spawnOrb(false, '#38BDF8', '#FEF08A', 22, true);
            triggerStageFlash('flash-super');
          }

          setTimeout(() => {
            if (!arenaState.active) return;
            arenaState.enemyHp = Math.max(0, arenaState.enemyHp - damage);
            resetActorAnims(enemyActor);
            void enemyActor.offsetWidth;
            enemyActor.classList.add('anim-hurt');
            triggerStageShake(true);

            const superColors = isWizard
              ? ['#E0F2FE', '#38BDF8', '#C084FC', '#FFFFFF']
              : ['#38BDF8', '#FDE047', '#F97316', '#FFFFFF'];
            BattleVfxCanvas.spawnShockwave(0.76, 0.52, superColors[0], 72);
            BattleVfxCanvas.spawnSparks(0.76, 0.50, superColors, 42, 1.35);

            spawnVfx(isWizard ? '✨ EXPECTO PATRONUM!' : '⚡ HADOUKEN SUPER!', 'super', 'center');
            spawnVfx(`-${damage} HP`, 'super-dmg', 'enemy');
            updateBattleHud();
          }, 220);
        } else if (isWizard) {
          // WIZARD NORMAL SPELL
          const spell = pickNonRepeatingMove(WIZARD_SPELLS);
          SoundSystem.playSpell();

          resetActorAnims(playerActor);
          void playerActor.offsetWidth;
          playerActor.classList.add(spell.anim);

          if (spell.vfx === 'lightning') {
            BattleVfxCanvas.spawnLightning(false, spell.colors[0], '#FFFFFF', 3.8);
          } else if (spell.vfx === 'fireball') {
            BattleVfxCanvas.spawnOrb(false, '#F97316', '#FEF08A', 16, false);
          } else if (spell.vfx === 'starburst') {
            BattleVfxCanvas.spawnLightning(false, '#FDE047', '#FFFFFF', 3.5);
            triggerStageFlash('flash-super');
          } else {
            BattleVfxCanvas.spawnOrb(false, spell.colors[0], '#FFFFFF', 15, false);
          }

          setTimeout(() => {
            if (!arenaState.active) return;
            arenaState.enemyHp = Math.max(0, arenaState.enemyHp - damage);
            resetActorAnims(enemyActor);
            void enemyActor.offsetWidth;
            enemyActor.classList.add('anim-hurt');
            triggerStageShake(false);

            BattleVfxCanvas.spawnShockwave(0.76, 0.50, spell.colors[0], 50);
            BattleVfxCanvas.spawnSparks(0.76, 0.50, spell.colors, 24, 1.05);

            spawnVfx(spell.name, 'callout', 'center');
            spawnVfx(`-${damage} HP`, 'dmg', 'enemy');
            updateBattleHud();
          }, 180);
        } else {
          // STREET FIGHTER NORMAL MOVE (kopy, údery, salta, komba!)
          const move = pickNonRepeatingMove(FIGHTER_MOVES);
          if (move.pose === 'kick' && typeof SoundSystem.playKick === 'function') {
            SoundSystem.playKick();
          } else {
            SoundSystem.playPunch();
          }

          resetActorAnims(playerActor);
          void playerActor.offsetWidth;
          setPlayerPose(move.pose);
          playerActor.classList.add(move.anim);

          if (move.secondPose) {
            setTimeout(() => { if (arenaState.active) setPlayerPose(move.secondPose); }, 220);
          }

          const hit1Time = move.doubleHit ? 150 : 190;
          setTimeout(() => {
            if (!arenaState.active) return;
            if (move.vfx === 'uppercut') {
              BattleVfxCanvas.spawnSlashArc(0.72, 0.48, '#F97316', true);
            } else if (move.vfx === 'kick-arc') {
              BattleVfxCanvas.spawnSlashArc(0.72, 0.46, '#38BDF8', false);
            } else if (move.vfx === 'shockwave') {
              BattleVfxCanvas.spawnShockwave(0.75, 0.54, '#FDE047', 60);
            } else {
              BattleVfxCanvas.spawnSlashArc(0.73, 0.48, '#FDE047', false);
            }

            BattleVfxCanvas.spawnSparks(0.75, 0.48, move.colors, 22, 1.05);
            resetActorAnims(enemyActor);
            void enemyActor.offsetWidth;
            enemyActor.classList.add('anim-hurt');
            triggerStageShake(false);

            if (!move.doubleHit) {
              arenaState.enemyHp = Math.max(0, arenaState.enemyHp - damage);
              spawnVfx(move.name, 'callout', 'center');
              spawnVfx(`-${damage} HP`, 'dmg', 'enemy');
              updateBattleHud();
            } else {
              const half1 = Math.floor(damage / 2);
              arenaState.enemyHp = Math.max(0, arenaState.enemyHp - half1);
              spawnVfx(`-${half1}`, 'dmg', 'enemy');
              updateBattleHud();
            }
          }, hit1Time);

          if (move.doubleHit) {
            setTimeout(() => {
              if (!arenaState.active) return;
              SoundSystem.playPunch();
              const half2 = damage - Math.floor(damage / 2);
              arenaState.enemyHp = Math.max(0, arenaState.enemyHp - half2);
              BattleVfxCanvas.spawnShockwave(0.76, 0.46, '#FDE047', 48);
              BattleVfxCanvas.spawnSparks(0.76, 0.46, move.colors, 24, 1.15);
              triggerStageShake(true);
              spawnVfx(move.name, 'callout', 'center');
              spawnVfx(`-${half2} HP`, 'super-dmg', 'enemy');
              updateBattleHud();
            }, 340);
          }
        }

        setTimeout(() => {
          if (!arenaState.active) return;
          resetActorAnims(playerActor);
          resetActorAnims(enemyActor);
          setPlayerPose('idle');
          if (arenaState.enemyHp <= 0) {
            finishBattle(true);
          } else {
            loadNextQuestion();
          }
        }, 920);
      }, CORRECT_ACTION_DELAY);
    } else {
      // ŠPATNÁ ODPOVĚĎ -> nejprve zvýrazníme správnou odpověď, pak soupeř zaútočí
      arenaState.combo = 0;
      arenaState.specialCharge = 0;

      if (buttons[optionIdx]) buttons[optionIdx].classList.add('is-wrong');
      q.options.forEach((opt, i) => {
        if (opt.isCorrect && buttons[i]) buttons[i].classList.add('is-reveal');
      });
      SoundSystem.playBad();

      setTimeout(() => {
        if (!arenaState.active) return;
        SoundSystem.playEnemyHit();

        resetActorAnims(enemyActor);
        void enemyActor.offsetWidth;
        enemyActor.classList.add('anim-enemy-attack');

        const opp = arenaState.opponent;
        const eColor = opp ? opp.attackColor : '#EF4444';
        if (opp && opp.attackStyle === 'lightning') {
          BattleVfxCanvas.spawnLightning(true, eColor, '#FFFFFF', 3.5);
        } else if (opp && (opp.attackStyle === 'fireball' || opp.attackStyle === 'orb')) {
          BattleVfxCanvas.spawnOrb(true, eColor, '#FEF08A', 15, false);
        } else {
          BattleVfxCanvas.spawnSlashArc(0.28, 0.50, eColor, false);
        }

        setTimeout(() => {
          if (!arenaState.active) return;
          arenaState.playerHp = Math.max(0, arenaState.playerHp - arenaState.enemyDamage);
          resetActorAnims(playerActor);
          void playerActor.offsetWidth;
          playerActor.classList.add('anim-hurt');
          triggerStageShake(false);
          triggerStageFlash('flash-damage');

          BattleVfxCanvas.spawnShockwave(0.25, 0.50, eColor, 46);
          BattleVfxCanvas.spawnSparks(0.25, 0.50, [eColor, '#FCA5A5', '#FFFFFF'], 20, 1);

          spawnVfx(`-${arenaState.enemyDamage} HP`, 'player-dmg', 'player');
          updateBattleHud();
        }, 190);

        setTimeout(() => {
          if (!arenaState.active) return;
          resetActorAnims(enemyActor);
          resetActorAnims(playerActor);
          if (arenaState.playerHp <= 0) {
            finishBattle(false);
          } else {
            loadNextQuestion();
          }
        }, 980);
      }, WRONG_ACTION_DELAY);
    }
  }

  function finishBattle(isVictory) {
    arenaState.active = false;
    arenaState.locked = true;

    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');
    const isWizard = arenaState.selectedGame === 'wizard';

    resetActorAnims(playerActor);
    resetActorAnims(enemyActor);

    if (isVictory) {
      if (isWizard) {
        // Wizard Fighter: soupeř se rozzáří a vybuchne do záplavy magických hvězd
        enemyActor.classList.add('anim-ko-explode');
        playerActor.classList.add('anim-victory-hop');
        triggerStageShake(true);
        triggerStageFlash('flash-patronus');
        SoundSystem.playSuperSpell();
        spawnVfx('💥 MAGICKÝ VÝBUCH!', 'super', 'center');

        setTimeout(() => {
          BattleVfxCanvas.spawnShockwave(0.70, 0.50, '#FDE047', 95);
          BattleVfxCanvas.spawnShockwave(0.70, 0.50, '#C084FC', 68);
          BattleVfxCanvas.spawnSparks(0.70, 0.50, ['#FDE047', '#C084FC', '#38BDF8', '#FFFFFF', '#F472B6'], 65, 1.55);
          SoundSystem.playSuperHit();
          triggerStageShake(true);
        }, 280);
      } else {
        // Street Fighter: soupeř se po K.O. složí na zem s dopadem a prachem
        enemyActor.classList.add('anim-ko-collapse');
        playerActor.classList.add('anim-victory-hop');
        triggerStageShake(true);
        triggerStageFlash('flash-super');
        spawnVfx('🥊 K.O.!', 'super', 'center');

        setTimeout(() => {
          SoundSystem.playEnemyHit();
          BattleVfxCanvas.spawnShockwave(0.72, 0.86, '#FDE047', 60);
          BattleVfxCanvas.spawnSparks(0.72, 0.85, ['#CBD5E1', '#FDE047', '#F97316', '#FFFFFF'], 28, 1.15);
          triggerStageShake(false);
        }, 420);
      }
    } else {
      playerActor.classList.add('anim-ko-collapse');
      SoundSystem.playDefeat();
    }

    if (!state.data.gameStats) {
      state.data.gameStats = { fighterWins: 0, wizardWins: 0, totalGamesPlayed: 0, bestCombo: 0 };
    }
    state.data.gameStats.totalGamesPlayed = (state.data.gameStats.totalGamesPlayed || 0) + 1;
    if (arenaState.maxCombo > (state.data.gameStats.bestCombo || 0)) {
      state.data.gameStats.bestCombo = arenaState.maxCombo;
    }
    if (isVictory) {
      if (isWizard) {
        state.data.gameStats.wizardWins = (state.data.gameStats.wizardWins || 0) + 1;
      } else {
        state.data.gameStats.fighterWins = (state.data.gameStats.fighterWins || 0) + 1;
      }
    }
    state.saveData();

    const accuracy = arenaState.totalAnswered > 0
      ? Math.round((arenaState.correctCount / arenaState.totalAnswered) * 100)
      : 0;
    const cfg = GAME_CONFIGS[arenaState.selectedGame] || GAME_CONFIGS.fighter;

    document.getElementById('battle-result-icon').textContent = isVictory ? cfg.victoryIcon : '🛡️';
    document.getElementById('battle-result-title').textContent = isVictory ? cfg.victoryTitle : 'SOUPEŘ TENTOKRÁT VYHRÁL';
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

    // Zobrazit vítězné/porážkové okno až po dohrání finální K.O. / výbuchové animace
    const revealDelay = isVictory ? 1250 : 850;
    setTimeout(() => {
      if (state.activeView !== 'view-arena-battle') return;
      if (isVictory) {
        SoundSystem.playFanfare();
        if (typeof startConfetti === 'function') startConfetti();
      }
      document.getElementById('battle-result-overlay').classList.remove('hidden');
    }, revealDelay);
  }

  // =========================================================================
  // 8. EVENT LISTENERS
  // =========================================================================

  document.addEventListener('DOMContentLoaded', () => {
    ['btn-open-arena', 'btn-dashboard-arena', 'btn-summary-arena'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', () => showView('view-arena-lobby'));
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
          BattleVfxCanvas.clear();
          showView('view-arena-lobby');
        }
      });
    }

    const rematchBtn = document.getElementById('btn-battle-rematch');
    if (rematchBtn) rematchBtn.addEventListener('click', startBattle);

    const toLobbyBtn = document.getElementById('btn-battle-to-lobby');
    if (toLobbyBtn) toLobbyBtn.addEventListener('click', () => {
      BattleVfxCanvas.clear();
      showView('view-arena-lobby');
    });

    const toDashBtn = document.getElementById('btn-battle-to-dashboard');
    if (toDashBtn) toDashBtn.addEventListener('click', () => {
      BattleVfxCanvas.clear();
      showView('view-dashboard');
    });

    document.addEventListener('keydown', (e) => {
      if (state.activeView !== 'view-arena-battle' || !arenaState.active || arenaState.locked) return;
      if (e.key >= '1' && e.key <= '4') {
        handleAnswer(parseInt(e.key, 10) - 1);
      }
    });

    window.addEventListener('resize', () => {
      if (state.activeView === 'view-arena-battle') {
        BattleVfxCanvas.resize();
      }
    });
  });

  window.MinigameArena = {
    renderLobby,
    startBattle
  };
})();
