/**
 * MINIGAMES.JS - Herní aréna (Street Fighter [Pixel Art] + Wizard Fighter [2D Cartoon])
 * 3 hratelní hrdinové se zbraněmi, 3 obtížnosti × 3 rotující nepřátelé,
 * výběr ze 2 Super komb při sérii 3 správných odpovědí a HTML5 Canvas VFX.
 */

(function () {
  // =========================================================================
  // 1. DATOVÁ KONFIGURACE MINIHER (HRDINOVÉ, ZBRANĚ, KOMBA, 3×3 NEPŘÁTELÉ)
  // =========================================================================

  const GAME_CONFIGS = {
    fighter: {
      id: 'fighter',
      title: '🥊 STREET FIGHTER',
      vsBadge: 'VS',
      specialLabel: 'KOMBO',
      victoryIcon: '🥊🏆',
      victoryTitle: 'K.O. — VÍTĚZSTVÍ!',
      themeClass: 'theme-fighter',
      pixelArt: true,
      backgroundImage: 'assets/fighter/bg.jpg',
      heroes: [
        {
          id: 'karate',
          name: 'Karate Mistr',
          weapon: '🥊 Rukavice & Kopy',
          hudName: 'KARATE',
          sprites: {
            idle: 'assets/fighter/player_idle.png',
            punch: 'assets/fighter/player_punch.png',
            kick: 'assets/fighter/player_kick.png'
          },
          moves: [
            { name: 'DOUBLE JAB!', pose: 'punch', anim: 'anim-sf-double-jab', doubleHit: true, vfx: 'slash', colors: ['#FDE047', '#F97316', '#FFFFFF'] },
            { name: 'SHORYUKEN!', pose: 'punch', anim: 'anim-sf-uppercut', doubleHit: false, vfx: 'uppercut', colors: ['#F97316', '#FDE047', '#EF4444'] },
            { name: 'ROUNDHOUSE KICK!', pose: 'kick', anim: 'anim-sf-roundhouse', doubleHit: false, vfx: 'kick-arc', colors: ['#38BDF8', '#FFFFFF', '#FDE047'] },
            { name: 'FLYING KICK!', pose: 'kick', anim: 'anim-sf-flying-kick', doubleHit: false, vfx: 'kick-arc', colors: ['#FDE047', '#38BDF8', '#FFFFFF'] },
            { name: 'SALTO KICK!', pose: 'kick', anim: 'anim-sf-somersault', doubleHit: false, vfx: 'shockwave', colors: ['#FB923C', '#FDE047', '#F43F5E'] },
            { name: 'TORNADO COMBO!', pose: 'kick', secondPose: 'punch', anim: 'anim-sf-tornado-combo', doubleHit: true, vfx: 'slash', colors: ['#F43F5E', '#FDE047', '#38BDF8'] },
            { name: 'BLESKOVÉ KOLENO!', pose: 'kick', anim: 'anim-hero-dash-strike', doubleHit: false, vfx: 'shockwave', colors: ['#38BDF8', '#FDE047', '#FFFFFF'] }
          ],
          superCombos: [
            {
              id: 'hadouken',
              label: '⚡ HADOUKEN',
              desc: 'Energetická vlna',
              damage: 22,
              pose: 'punch',
              anim: 'anim-super',
              vfxType: 'hadouken',
              colors: ['#38BDF8', '#FDE047', '#FFFFFF']
            },
            {
              id: 'dragon_salto',
              label: '🔥 DRAČÍ SALTO',
              desc: 'Ohnivý skok & výbuch',
              damage: 24,
              pose: 'kick',
              anim: 'anim-sf-somersault',
              vfxType: 'meteor',
              colors: ['#F97316', '#FDE047', '#EF4444']
            }
          ]
        },
        {
          id: 'samurai',
          name: 'Samuraj',
          weapon: '⚔️ Katana',
          hudName: 'SAMURAJ',
          sprites: {
            idle: 'assets/fighter/hero_samurai.png',
            punch: 'assets/fighter/hero_samurai.png',
            kick: 'assets/fighter/hero_samurai.png'
          },
          moves: [
            { name: 'BLESKOVÝ SEK!', pose: 'idle', anim: 'anim-hero-dash-strike', doubleHit: false, vfx: 'cross-slash', colors: ['#38BDF8', '#FFFFFF', '#6366F1'] },
            { name: 'DVOJITÁ KATANA!', pose: 'idle', anim: 'anim-sf-double-jab', doubleHit: true, vfx: 'cross-slash', colors: ['#22D3EE', '#FDE047', '#FFFFFF'] },
            { name: 'PRŮLET STÍNEM!', pose: 'idle', anim: 'anim-hero-teleport-slash', doubleHit: false, vfx: 'cross-slash', colors: ['#818CF8', '#38BDF8', '#FFFFFF'] },
            { name: 'VÝSKOK & SEK!', pose: 'idle', anim: 'anim-sf-flying-kick', doubleHit: false, vfx: 'kick-arc', colors: ['#38BDF8', '#E0F2FE', '#FFFFFF'] },
            { name: 'OTOČKA KATANOU!', pose: 'idle', anim: 'anim-sf-somersault', doubleHit: false, vfx: 'cross-slash', colors: ['#67E8F9', '#FDE047', '#FFFFFF'] }
          ],
          superCombos: [
            {
              id: 'flash_slash',
              label: '⚔️ BLESKOVÝ PRŮLET',
              desc: '3x křížový sek',
              damage: 22,
              pose: 'idle',
              anim: 'anim-hero-teleport-slash',
              vfxType: 'cross-storm',
              colors: ['#38BDF8', '#FFFFFF', '#818CF8']
            },
            {
              id: 'blade_tornado',
              label: '🌪️ DRAČÍ TORNÁDO',
              desc: 'Vír katanou + blesk',
              damage: 24,
              pose: 'idle',
              anim: 'anim-sf-tornado-combo',
              vfxType: 'sky-storm',
              colors: ['#22D3EE', '#FDE047', '#FFFFFF']
            }
          ]
        },
        {
          id: 'knight',
          name: 'Kyber Rytíř',
          weapon: '🔨 Kladivo',
          hudName: 'RYTÍŘ',
          sprites: {
            idle: 'assets/fighter/hero_knight.png',
            punch: 'assets/fighter/hero_knight.png',
            kick: 'assets/fighter/hero_knight.png'
          },
          moves: [
            { name: 'DRTIVÝ ÚDER!', pose: 'idle', anim: 'anim-hero-hammer-slam', doubleHit: false, vfx: 'shockwave', colors: ['#FBBF24', '#F97316', '#FFFFFF'] },
            { name: 'BLESKOVÝ ŠVIH!', pose: 'idle', anim: 'anim-hero-dash-strike', doubleHit: false, vfx: 'lightning', colors: ['#FDE047', '#38BDF8', '#FFFFFF'] },
            { name: 'DVOJITÝ NÁRAZ!', pose: 'idle', anim: 'anim-sf-double-jab', doubleHit: true, vfx: 'shockwave', colors: ['#F59E0B', '#FDE047', '#FFFFFF'] },
            { name: 'PLAZMOVÝ ZVEDÁK!', pose: 'idle', anim: 'anim-sf-uppercut', doubleHit: false, vfx: 'uppercut', colors: ['#38BDF8', '#FDE047', '#FFFFFF'] },
            { name: 'OTOČKA KLADIVEM!', pose: 'idle', anim: 'anim-sf-somersault', doubleHit: false, vfx: 'shockwave', colors: ['#FBBF24', '#38BDF8', '#FFFFFF'] }
          ],
          superCombos: [
            {
              id: 'earthquake',
              label: '💥 ZEMĚTŘESENÍ',
              desc: 'Skok a rázová vlna',
              damage: 24,
              pose: 'idle',
              anim: 'anim-hero-hammer-slam',
              vfxType: 'quake',
              colors: ['#F59E0B', '#FDE047', '#EF4444']
            },
            {
              id: 'hammer_storm',
              label: '🌩️ BOUŘE KLADIVA',
              desc: 'Salva blesků z nebe',
              damage: 22,
              pose: 'idle',
              anim: 'anim-super',
              vfxType: 'sky-storm',
              colors: ['#FDE047', '#38BDF8', '#FFFFFF']
            }
          ]
        }
      ],
      tiers: [
        {
          id: 'easy',
          label: 'Lehký',
          sub: '120 HP • 3 soupeři',
          hp: 120,
          enemyDamage: 14,
          previewSprite: 'assets/fighter/enemy_ninja.png',
          enemies: [
            { id: 'ninja', name: 'Stínový Ninja', sprite: 'assets/fighter/enemy_ninja.png', filter: '', attackAnim: 'anim-enemy-dash', attackStyle: 'slash', attackColor: '#F43F5E' },
            { id: 'boxer', name: 'Železný Boxer', sprite: 'assets/fighter/enemy_boxer.png', filter: '', attackAnim: 'anim-enemy-double', attackStyle: 'slash', attackColor: '#F97316' },
            { id: 'gold_ninja', name: 'Zlatý Ninja', sprite: 'assets/fighter/enemy_ninja.png', filter: 'hue-rotate(42deg) saturate(1.4)', attackAnim: 'anim-enemy-teleport', attackStyle: 'lightning', attackColor: '#FBBF24' }
          ]
        },
        {
          id: 'medium',
          label: 'Střední',
          sub: '180 HP • 3 soupeři',
          hp: 180,
          enemyDamage: 17,
          previewSprite: 'assets/fighter/enemy_ronin.png',
          enemies: [
            { id: 'cyber', name: 'Kyber Robo', sprite: 'assets/fighter/enemy_cyber.png', filter: '', attackAnim: 'anim-enemy-beam', attackStyle: 'lightning', attackColor: '#22D3EE' },
            { id: 'ronin', name: 'Stínový Ronin', sprite: 'assets/fighter/enemy_ronin.png', filter: '', attackAnim: 'anim-enemy-teleport', attackStyle: 'cross-slash', attackColor: '#A855F7' },
            { id: 'plasma_robo', name: 'Plazma Robo', sprite: 'assets/fighter/enemy_cyber.png', filter: 'hue-rotate(120deg) saturate(1.4)', attackAnim: 'anim-enemy-jump-slam', attackStyle: 'orb', attackColor: '#F43F5E' }
          ]
        },
        {
          id: 'boss',
          label: 'Boss',
          sub: '240 HP • 3 bossové',
          hp: 240,
          enemyDamage: 20,
          previewSprite: 'assets/fighter/enemy_golem.png',
          enemies: [
            { id: 'dragon', name: 'Dračí Šampion', sprite: 'assets/fighter/enemy_dragon.png', filter: '', attackAnim: 'anim-enemy-beam', attackStyle: 'fireball', attackColor: '#F97316' },
            { id: 'golem', name: 'Lávový Golem', sprite: 'assets/fighter/enemy_golem.png', filter: '', attackAnim: 'anim-enemy-jump-slam', attackStyle: 'shockwave', attackColor: '#EF4444' },
            { id: 'dark_dragon', name: 'Temný Drak', sprite: 'assets/fighter/enemy_dragon.png', filter: 'hue-rotate(250deg) saturate(1.3)', attackAnim: 'anim-enemy-swoop', attackStyle: 'lightning', attackColor: '#C084FC' }
          ]
        }
      ]
    },

    wizard: {
      id: 'wizard',
      title: '🪄 WIZARD FIGHTER',
      vsBadge: '🪄',
      specialLabel: 'KOUZLO',
      victoryIcon: '🪄🏆',
      victoryTitle: 'WIZARD VICTORY!',
      themeClass: 'theme-wizard',
      pixelArt: false,
      backgroundImage: null,
      heroes: [
        {
          id: 'witch',
          name: 'Kouzelnice',
          weapon: '🪄 Dubová hůlka',
          hudName: 'KOUZELNICE',
          sprites: { idle: 'assets/wizard/player_idle.png' },
          moves: [
            { name: 'EXPELLIARMUS!', anim: 'anim-wiz-cast', vfx: 'lightning', colors: ['#F87171', '#FDE047', '#FFFFFF'] },
            { name: 'STUPOR!', anim: 'anim-wiz-cast', vfx: 'orb', colors: ['#F43F5E', '#FB7185', '#FDE047'] },
            { name: 'LUMOS MAXIMA!', anim: 'anim-wiz-leap', vfx: 'starburst', colors: ['#FEF08A', '#FBBF24', '#FFFFFF'] },
            { name: 'INCENDIO!', anim: 'anim-wiz-cast', vfx: 'fireball', colors: ['#F97316', '#FDE047', '#EF4444'] },
            { name: 'PROTEGO IMPULS!', anim: 'anim-wiz-spin-cast', vfx: 'shockwave', colors: ['#38BDF8', '#C084FC', '#FFFFFF'] }
          ],
          superCombos: [
            {
              id: 'patronus',
              label: '🦌 EXPECTO PATRONUM',
              desc: 'Stříbrná vlna Patrona',
              damage: 22,
              anim: 'anim-super',
              vfxType: 'patronus',
              colors: ['#E0F2FE', '#38BDF8', '#FFFFFF']
            },
            {
              id: 'star_nova',
              label: '🌟 HVĚZDNÁ NOVA',
              desc: 'Zlatá exploze hvězd',
              damage: 24,
              anim: 'anim-wiz-leap',
              vfxType: 'meteor',
              colors: ['#FDE047', '#FBBF24', '#FFFFFF']
            }
          ]
        },
        {
          id: 'firemage',
          name: 'Ohnivý Mág',
          weapon: '🔥 Ohnivá hůl',
          hudName: 'OHNIVÝ MÁG',
          sprites: { idle: 'assets/wizard/hero_firemage.png' },
          moves: [
            { name: 'OHNIVÁ KOULE!', anim: 'anim-wiz-cast', vfx: 'fireball', colors: ['#F97316', '#FDE047', '#EF4444'] },
            { name: 'LÁVOVÝ ŠÍP!', anim: 'anim-wiz-leap', vfx: 'lightning', colors: ['#EF4444', '#FDE047', '#FFFFFF'] },
            { name: 'PLAMENNÝ BIČ!', anim: 'anim-wiz-spin-cast', vfx: 'cross-slash', colors: ['#FB923C', '#FDE047', '#EF4444'] },
            { name: 'FÉNIXŮV VÝBOJ!', anim: 'anim-wiz-cast', vfx: 'orb', colors: ['#F59E0B', '#FDE047', '#FFFFFF'] }
          ],
          superCombos: [
            {
              id: 'meteor_rain',
              label: '☄️ METEORICKÝ DÉŠŤ',
              desc: '3 padající meteory',
              damage: 24,
              anim: 'anim-wiz-leap',
              vfxType: 'meteor',
              colors: ['#F97316', '#EF4444', '#FDE047']
            },
            {
              id: 'inferno_wave',
              label: '🔥 INFERNO VLNA',
              desc: 'Ohnivá vlna přes arénu',
              damage: 22,
              anim: 'anim-super',
              vfxType: 'hadouken',
              colors: ['#EF4444', '#F97316', '#FDE047']
            }
          ]
        },
        {
          id: 'frost',
          name: 'Ledová Víla',
          weapon: '❄️ Ledové žezlo',
          hudName: 'LEDOVÁ VÍLA',
          sprites: { idle: 'assets/wizard/hero_frost.png' },
          moves: [
            { name: 'LEDOVÉ KOPÍ!', anim: 'anim-wiz-cast', vfx: 'orb', colors: ['#38BDF8', '#BAE6FD', '#FFFFFF'] },
            { name: 'MRAZIVÝ BLESK!', anim: 'anim-wiz-leap', vfx: 'lightning', colors: ['#67E8F9', '#38BDF8', '#FFFFFF'] },
            { name: 'KRYSTALOVÝ SEK!', anim: 'anim-wiz-spin-cast', vfx: 'cross-slash', colors: ['#BAE6FD', '#38BDF8', '#FFFFFF'] },
            { name: 'SNĚHOVÝ VÍR!', anim: 'anim-wiz-cast', vfx: 'shockwave', colors: ['#E0F2FE', '#38BDF8', '#818CF8'] }
          ],
          superCombos: [
            {
              id: 'frost_storm',
              label: '❄️ LEDOVÁ BOUŘE',
              desc: 'Blesky mrazu z nebe',
              damage: 22,
              anim: 'anim-wiz-leap',
              vfxType: 'sky-storm',
              colors: ['#38BDF8', '#BAE6FD', '#FFFFFF']
            },
            {
              id: 'crystal_nova',
              label: '💎 KRYSTALOVÁ NOVA',
              desc: 'Obří mrazivá exploze',
              damage: 24,
              anim: 'anim-super',
              vfxType: 'quake',
              colors: ['#67E8F9', '#E0F2FE', '#818CF8']
            }
          ]
        }
      ],
      tiers: [
        {
          id: 'easy',
          label: 'Lehký',
          sub: '120 HP • 3 soupeři',
          hp: 120,
          enemyDamage: 14,
          previewSprite: 'assets/wizard/enemy_goblin.png',
          enemies: [
            { id: 'pixie', name: 'Zlobivý Skřítek', sprite: 'assets/wizard/enemy_pixie.png', filter: '', attackAnim: 'anim-enemy-swoop', attackStyle: 'lightning', attackColor: '#38BDF8' },
            { id: 'goblin', name: 'Skřet Alchymista', sprite: 'assets/wizard/enemy_goblin.png', filter: '', attackAnim: 'anim-enemy-beam', attackStyle: 'orb', attackColor: '#EC4899' },
            { id: 'fire_pixie', name: 'Ohnivý Skřítek', sprite: 'assets/wizard/enemy_pixie.png', filter: 'hue-rotate(155deg) saturate(1.4)', attackAnim: 'anim-enemy-teleport', attackStyle: 'fireball', attackColor: '#F97316' }
          ]
        },
        {
          id: 'medium',
          label: 'Střední',
          sub: '180 HP • 3 soupeři',
          hp: 180,
          enemyDamage: 17,
          previewSprite: 'assets/wizard/enemy_gargoyle.png',
          enemies: [
            { id: 'wraith', name: 'Stínový Přízrak', sprite: 'assets/wizard/enemy_wraith.png', filter: '', attackAnim: 'anim-enemy-teleport', attackStyle: 'orb', attackColor: '#A855F7' },
            { id: 'gargoyle', name: 'Kamenný Chrlič', sprite: 'assets/wizard/enemy_gargoyle.png', filter: '', attackAnim: 'anim-enemy-jump-slam', attackStyle: 'shockwave', attackColor: '#F59E0B' },
            { id: 'ice_wraith', name: 'Ledový Přízrak', sprite: 'assets/wizard/enemy_wraith.png', filter: 'hue-rotate(-75deg) saturate(1.4)', attackAnim: 'anim-enemy-swoop', attackStyle: 'lightning', attackColor: '#38BDF8' }
          ]
        },
        {
          id: 'boss',
          label: 'Boss',
          sub: '240 HP • 3 bossové',
          hp: 240,
          enemyDamage: 20,
          previewSprite: 'assets/wizard/enemy_phoenix.png',
          enemies: [
            { id: 'basilisk', name: 'Temný Bazilišek', sprite: 'assets/wizard/enemy_basilisk.png', filter: '', attackAnim: 'anim-enemy-beam', attackStyle: 'fireball', attackColor: '#F59E0B' },
            { id: 'phoenix', name: 'Temný Fénix', sprite: 'assets/wizard/enemy_phoenix.png', filter: '', attackAnim: 'anim-enemy-swoop', attackStyle: 'fireball', attackColor: '#EC4899' },
            { id: 'crystal_basilisk', name: 'Krystalový Drak', sprite: 'assets/wizard/enemy_basilisk.png', filter: 'hue-rotate(190deg) saturate(1.3)', attackAnim: 'anim-enemy-jump-slam', attackStyle: 'lightning', attackColor: '#38BDF8' }
          ]
        }
      ]
    }
  };

  // =========================================================================
  // 2. HTML5 CANVAS 60 FPS VFX ENGINE
  // =========================================================================

  const BattleVfxCanvas = {
    canvas: null,
    ctx: null,
    width: 400,
    height: 176,
    rafId: null,
    particles: [],
    rings: [],
    bolts: [],
    orbs: [],
    arcs: [],
    slashes: [],
    fissures: [],
    debris: [],
    beams: [],
    charges: [],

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
      const h = Math.max(150, Math.round(rect.height || 176));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = w;
      this.height = h;
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
          this.arcs.length > 0 ||
          this.slashes.length > 0 ||
          this.fissures.length > 0 ||
          this.debris.length > 0 ||
          this.beams.length > 0 ||
          this.charges.length > 0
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
      this.slashes = [];
      this.fissures = [];
      this.debris = [];
      this.beams = [];
      this.charges = [];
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
          star: Math.random() > 0.5
        });
      }
      this.startLoop();
    },

    spawnShockwave(xPct, yPct, color, maxR = 56) {
      this.resize();
      this.rings.push({ x: this.width * xPct, y: this.height * yPct, r: 8, maxR, color, life: 1 });
      this.startLoop();
    },

    spawnLightning(fromEnemy, color = '#FDE047', coreColor = '#FFFFFF', thickness = 3.5) {
      this.resize();
      const x1 = fromEnemy ? this.width * 0.72 : this.width * 0.28;
      const x2 = fromEnemy ? this.width * 0.26 : this.width * 0.74;
      const y1 = this.height * 0.48;
      const y2 = this.height * 0.46;
      this._pushBolt(x1, y1, x2, y2, color, coreColor, thickness);
    },

    spawnSkyLightning(xPct, color = '#FDE047', coreColor = '#FFFFFF', thickness = 4.2) {
      this.resize();
      const x = this.width * xPct;
      this._pushBolt(x + (Math.random() - 0.5) * 24, 0, x, this.height * 0.84, color, coreColor, thickness);
    },

    _pushBolt(x1, y1, x2, y2, color, coreColor, thickness) {
      const segments = 10;
      const pts = [];
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const jitter = i === 0 || i === segments ? 0 : (Math.random() - 0.5) * 26;
        pts.push({ x: x1 + (x2 - x1) * t + jitter * 0.5, y: y1 + (y2 - y1) * t + jitter });
      }
      this.bolts.push({ pts, color, coreColor, thickness, life: 1 });
      this.startLoop();
    },

    spawnOrb(fromEnemy, color, coreColor, radius = 15, isSuper = false, customStart = null, customEnd = null) {
      this.resize();
      const startX = customStart ? this.width * customStart.x : (fromEnemy ? this.width * 0.70 : this.width * 0.29);
      const startY = customStart ? this.height * customStart.y : this.height * 0.48;
      const endX = customEnd ? this.width * customEnd.x : (fromEnemy ? this.width * 0.26 : this.width * 0.74);
      const endY = customEnd ? this.height * customEnd.y : this.height * 0.48;
      this.orbs.push({
        x: startX, y: startY, startX, startY, endX, endY,
        t: 0, speed: isSuper ? 0.055 : 0.075, radius, color, coreColor, isSuper
      });
      this.startLoop();
    },

    spawnSlashArc(xPct, yPct, color, isUppercut = false) {
      this.resize();
      this.arcs.push({
        x: this.width * xPct, y: this.height * yPct,
        r: isUppercut ? 48 : 40,
        startAngle: isUppercut ? Math.PI * 0.7 : -Math.PI * 0.65,
        endAngle: isUppercut ? -Math.PI * 0.35 : Math.PI * 0.45,
        color, life: 1
      });
      this.startLoop();
    },

    spawnCrossSlash(xPct, yPct, color = '#38BDF8', len = 48) {
      this.resize();
      const cx = this.width * xPct;
      const cy = this.height * yPct;
      const offset = (Math.random() - 0.5) * 0.35;
      this.slashes.push({ cx, cy, len, angle: -0.72 + offset, color, life: 1 });
      this.slashes.push({ cx, cy, len, angle: 0.72 + offset, color, life: 1 });
      this.startLoop();
    },

    // Trhliny v zemi pro Zemětřesení / Krystalovou Novu
    spawnFissures(color = '#F59E0B', coreColor = '#FEF08A') {
      this.resize();
      const baseY = this.height * 0.86;
      for (let f = 0; f < 3; f++) {
        const pts = [];
        const startX = this.width * (0.28 + f * 0.06);
        const endX = this.width * (0.88 - f * 0.04);
        const steps = 9;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          pts.push({
            x: startX + (endX - startX) * t,
            y: baseY + (Math.random() - 0.5) * (18 + f * 6)
          });
        }
        this.fissures.push({ pts, color, coreColor, progress: 0, life: 1 });
      }
      this.startLoop();
    },

    // Létající kameny / krystaly ze země při Zemětřesení
    spawnDebris(colors, count = 22) {
      this.resize();
      for (let i = 0; i < count; i++) {
        this.debris.push({
          x: this.width * (0.34 + Math.random() * 0.52),
          y: this.height * (0.82 + Math.random() * 0.1),
          vx: (Math.random() - 0.4) * 4.5,
          vy: -(4.2 + Math.random() * 5.8),
          size: 5 + Math.random() * 7,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.35,
          color: colors[i % colors.length],
          life: 1
        });
      }
      this.startLoop();
    },

    // Nabíjející se energetická koule před výstřelem (Hadouken / Patronus)
    spawnChargeGlow(xPct, yPct, color, coreColor = '#FFFFFF') {
      this.resize();
      this.charges.push({
        x: this.width * xPct,
        y: this.height * yPct,
        r: 8,
        maxR: 34,
        color,
        coreColor,
        life: 1
      });
      this.startLoop();
    },

    // Obří energetický paprsek přes celou arénu (Hadouken / Patronus / Inferno)
    spawnMegaBeam(color, coreColor = '#FFFFFF', height = 34) {
      this.resize();
      this.beams.push({
        x1: this.width * 0.28,
        x2: this.width * 0.92,
        y: this.height * 0.48,
        height,
        color,
        coreColor,
        progress: 0,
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
        if (ring.life <= 0) { this.rings.splice(i, 1); continue; }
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

      // 2. Slash arcs
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        const a = this.arcs[i];
        a.r += 2.2;
        a.life -= 0.07;
        if (a.life <= 0) { this.arcs.splice(i, 1); continue; }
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

      // 3. Cross slashes (Katana / Crystal)
      for (let i = this.slashes.length - 1; i >= 0; i--) {
        const s = this.slashes[i];
        s.life -= 0.075;
        if (s.life <= 0) { this.slashes.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(s.cx, s.cy);
        ctx.rotate(s.angle);
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 7 * s.life;
        ctx.lineCap = 'round';
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(-s.len, 0);
        ctx.lineTo(s.len, 0);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5 * s.life;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Lightning bolts
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        const b = this.bolts[i];
        b.life -= 0.065;
        if (b.life <= 0) { this.bolts.splice(i, 1); continue; }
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

      // 5. Moving orbs / meteors
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.t += o.speed;
        if (o.t >= 1) { this.orbs.splice(i, 1); continue; }
        o.x = o.startX + (o.endX - o.startX) * o.t;
        o.y = o.startY + (o.endY - o.startY) * o.t;
        const dx = o.endX - o.startX;
        const dy = o.endY - o.startY;
        const angle = Math.atan2(dy, dx);

        if (Math.random() > 0.25) {
          this.particles.push({
            x: o.x - Math.cos(angle) * o.radius * 0.6,
            y: o.y - Math.sin(angle) * o.radius * 0.6,
            vx: -Math.cos(angle) * (1.4 + Math.random() * 2),
            vy: -Math.sin(angle) * (1.4 + Math.random() * 2) + (Math.random() - 0.5) * 1.4,
            r: 2 + Math.random() * 2.5,
            color: o.color,
            life: 0.85,
            decay: 0.055,
            gravity: 0,
            star: o.isSuper
          });
        }

        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.rotate(angle);
        const tailLen = o.isSuper ? 74 : 40;
        const grad = ctx.createLinearGradient(-tailLen, 0, o.radius, 0);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.65, o.color);
        grad.addColorStop(1, o.coreColor);
        ctx.fillStyle = grad;
        ctx.shadowColor = o.color;
        ctx.shadowBlur = o.isSuper ? 26 : 16;
        ctx.beginPath();
        ctx.ellipse(-tailLen * 0.24, 0, o.isSuper ? 42 : 23, o.radius * 0.88, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = o.coreColor;
        ctx.beginPath();
        ctx.arc(0, 0, o.radius * 0.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 6. Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.96;
        p.life -= p.decay;
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }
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

      // 7. Ground fissures (Zemětřesení / Krystalová nova)
      for (let i = this.fissures.length - 1; i >= 0; i--) {
        const f = this.fissures[i];
        f.progress = Math.min(1, f.progress + 0.14);
        if (f.progress >= 1) f.life -= 0.024;
        if (f.life <= 0) { this.fissures.splice(i, 1); continue; }
        const maxIdx = Math.max(1, Math.floor(f.pts.length * f.progress));
        ctx.save();
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.lineJoin = 'miter';
        ctx.lineCap = 'round';
        ctx.strokeStyle = f.color;
        ctx.lineWidth = 8 * f.life;
        ctx.shadowColor = f.color;
        ctx.shadowBlur = 18;
        ctx.beginPath();
        for (let j = 0; j < maxIdx; j++) {
          if (j === 0) ctx.moveTo(f.pts[j].x, f.pts[j].y);
          else ctx.lineTo(f.pts[j].x, f.pts[j].y);
        }
        ctx.stroke();
        ctx.strokeStyle = f.coreColor;
        ctx.lineWidth = 3 * f.life;
        ctx.stroke();
        ctx.restore();
      }

      // 8. Flying rock / crystal debris
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const d = this.debris[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.28;
        d.rot += d.vrot;
        d.life -= 0.022;
        if (d.life <= 0) { this.debris.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, d.life);
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.fillStyle = d.color;
        ctx.shadowColor = d.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(-d.size * 0.6, -d.size * 0.4);
        ctx.lineTo(d.size * 0.5, -d.size * 0.6);
        ctx.lineTo(d.size * 0.7, d.size * 0.4);
        ctx.lineTo(-d.size * 0.4, d.size * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 9. Charge glow orb
      for (let i = this.charges.length - 1; i >= 0; i--) {
        const c = this.charges[i];
        c.r += (c.maxR - c.r) * 0.16;
        c.life -= 0.045;
        if (c.life <= 0) { this.charges.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.life);
        const grad = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r);
        grad.addColorStop(0, c.coreColor);
        grad.addColorStop(0.5, c.color);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 10. Mega Energy Beam (Hadouken / Patronus / Inferno)
      for (let i = this.beams.length - 1; i >= 0; i--) {
        const bm = this.beams[i];
        bm.progress = Math.min(1, bm.progress + 0.18);
        if (bm.progress >= 1) bm.life -= 0.032;
        if (bm.life <= 0) { this.beams.splice(i, 1); continue; }
        const curX2 = bm.x1 + (bm.x2 - bm.x1) * bm.progress;
        const h = bm.height * (0.45 + 0.55 * bm.life);
        ctx.save();
        ctx.globalAlpha = Math.max(0, bm.life);
        ctx.shadowColor = bm.color;
        ctx.shadowBlur = 26;
        ctx.fillStyle = bm.color;
        ctx.beginPath();
        ctx.roundRect(bm.x1, bm.y - h / 2, Math.max(10, curX2 - bm.x1), h, h / 2);
        ctx.fill();
        ctx.fillStyle = bm.coreColor;
        ctx.beginPath();
        ctx.roundRect(bm.x1, bm.y - h * 0.24, Math.max(8, curX2 - bm.x1), h * 0.48, h * 0.24);
        ctx.fill();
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
    cfg.heroes.forEach(h => Object.values(h.sprites || {}).forEach(u => urls.push(u)));
    cfg.tiers.forEach(t => t.enemies.forEach(e => { if (e.sprite) urls.push(e.sprite); }));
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
    const hero = arenaState.hero;
    const imgEl = document.getElementById('battle-player-sprite');
    if (!hero || !imgEl) return;
    const src = (hero.sprites && hero.sprites[poseKey]) || hero.sprites.idle;
    if (src && imgEl.getAttribute('src') !== src) {
      imgEl.setAttribute('src', src);
    }
  }

  // =========================================================================
  // 4. STAV MINIHRY
  // =========================================================================

  const arenaState = {
    selectedGame: 'fighter',
    selectedHeroIdx: { fighter: 0, wizard: 0 },
    selectedTierIdx: 0,
    selectedChapterId: 'all',
    mode: 'cz-en',
    lastEnemyIdByTier: {},

    active: false,
    locked: false,
    awaitingComboChoice: false,
    hero: null,
    tier: null,
    opponent: null,
    playerHp: 100,
    playerMaxHp: 100,
    enemyHp: 120,
    enemyMaxHp: 120,
    enemyDamage: 14,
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
  // 5. LOBBY (VÝBĚR HRY, HRDINY, OBTÍŽNOSTI A KAPITOLY)
  // =========================================================================

  function renderHeroGrid() {
    const grid = document.getElementById('arena-hero-grid');
    if (!grid) return;
    const cfg = GAME_CONFIGS[arenaState.selectedGame] || GAME_CONFIGS.fighter;
    const curIdx = arenaState.selectedHeroIdx[cfg.id] || 0;

    grid.innerHTML = '';
    cfg.heroes.forEach((hero, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `opponent-card hero-card${idx === curIdx ? ' active' : ''}`;
      btn.innerHTML = `
        <img src="${hero.sprites.idle}" alt="${escapeHtml(hero.name)}" class="opponent-thumb${cfg.pixelArt ? ' is-pixel-art' : ''}">
        <strong class="opponent-name">${escapeHtml(hero.name)}</strong>
        <small class="opponent-tier">${escapeHtml(hero.weapon)}</small>
      `;
      btn.addEventListener('click', () => {
        arenaState.selectedHeroIdx[cfg.id] = idx;
        renderHeroGrid();
      });
      grid.appendChild(btn);
    });
  }

  function renderOpponentsGrid() {
    const grid = document.getElementById('arena-opponent-grid');
    if (!grid) return;
    const cfg = GAME_CONFIGS[arenaState.selectedGame] || GAME_CONFIGS.fighter;
    if (arenaState.selectedTierIdx >= cfg.tiers.length) {
      arenaState.selectedTierIdx = 0;
    }

    grid.innerHTML = '';
    cfg.tiers.forEach((tier, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `opponent-card${idx === arenaState.selectedTierIdx ? ' active' : ''}`;
      const namesList = tier.enemies.map(e => e.name).join(', ');
      btn.innerHTML = `
        <img src="${tier.previewSprite}" alt="${escapeHtml(tier.label)}" class="opponent-thumb${cfg.pixelArt ? ' is-pixel-art' : ''}">
        <strong class="opponent-name">${escapeHtml(tier.label)}</strong>
        <small class="opponent-tier">${escapeHtml(tier.sub)}</small>
      `;
      btn.title = `Soupeři v této úrovni: ${namesList}`;
      btn.addEventListener('click', () => {
        arenaState.selectedTierIdx = idx;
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

    renderHeroGrid();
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

  function pickRotatingEnemy(gameId, tier) {
    const key = `${gameId}_${tier.id}`;
    const lastId = arenaState.lastEnemyIdByTier[key];
    const pool = tier.enemies.filter(e => e.id !== lastId);
    const chosen = pool.length > 0
      ? pool[Math.floor(Math.random() * pool.length)]
      : tier.enemies[0];
    arenaState.lastEnemyIdByTier[key] = chosen.id;
    return chosen;
  }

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
    const heroIdx = arenaState.selectedHeroIdx[cfg.id] || 0;
    const hero = cfg.heroes[heroIdx] || cfg.heroes[0];
    const tier = cfg.tiers[arenaState.selectedTierIdx] || cfg.tiers[0];
    const opponent = pickRotatingEnemy(cfg.id, tier);

    arenaState.active = true;
    arenaState.locked = false;
    arenaState.awaitingComboChoice = false;
    arenaState.hero = hero;
    arenaState.tier = tier;
    arenaState.opponent = opponent;
    arenaState.playerMaxHp = 100;
    arenaState.playerHp = 100;
    arenaState.enemyMaxHp = tier.hp;
    arenaState.enemyHp = tier.hp;
    arenaState.enemyDamage = tier.enemyDamage;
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
    document.getElementById('hud-player-name').textContent = hero.hudName;
    document.getElementById('hud-enemy-name').textContent = opponent.name.toUpperCase();
    document.getElementById('hud-enemy-tier').textContent = `${tier.label} • ${tier.hp} HP`;
    document.getElementById('hud-vs-badge').textContent = cfg.vsBadge;
    document.getElementById('special-bar-label').textContent = cfg.specialLabel;

    renderStageBackground(cfg.id);

    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');
    playerActor.className = 'battle-actor actor-player';
    enemyActor.className = 'battle-actor actor-enemy';

    const pxCls = cfg.pixelArt ? ' is-pixel-art' : '';
    const filterStyle = opponent.filter ? ` style="filter: ${opponent.filter} drop-shadow(0 6px 8px rgba(0,0,0,0.55));"` : '';
    playerActor.innerHTML = `
      <div class="actor-ground-shadow"></div>
      <div class="actor-aura-glow"></div>
      <img id="battle-player-sprite" src="${hero.sprites.idle}" alt="${escapeHtml(hero.name)}" class="actor-sprite-img${pxCls}">
    `;
    enemyActor.innerHTML = `
      <div class="actor-ground-shadow"></div>
      <img id="battle-enemy-sprite" src="${opponent.sprite}" alt="${escapeHtml(opponent.name)}" class="actor-sprite-img${pxCls}"${filterStyle}>
    `;

    document.getElementById('battle-result-overlay').classList.add('hidden');
    document.getElementById('battle-combo-picker').classList.add('hidden');
    document.getElementById('battle-options-grid').classList.remove('hidden');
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
    if (distractors.length < 3) collectFrom(fallbackCandidates);

    const options = shuffleArray([
      { text: correctText, isCorrect: true },
      ...distractors.map(t => ({ text: t, isCorrect: false }))
    ]);

    return { word, dir, promptText, correctText, options };
  }

  function loadNextQuestion() {
    if (!arenaState.active) return;
    arenaState.locked = false;
    arenaState.awaitingComboChoice = false;

    const picker = document.getElementById('battle-combo-picker');
    const grid = document.getElementById('battle-options-grid');
    if (picker) picker.classList.add('hidden');
    if (grid) grid.classList.remove('hidden');

    const q = buildQuestion();
    arenaState.currentQuestion = q;

    const dirBadge = document.getElementById('battle-prompt-dir');
    const promptEl = document.getElementById('battle-prompt-word');
    const audioBtn = document.getElementById('battle-audio-btn');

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
  // 7. VÝBĚR ZE 2 SUPER KOMB (BEZ NARUŠENÍ FLOW)
  // =========================================================================

  function showSuperComboPicker() {
    if (!arenaState.active || !arenaState.hero) return;
    arenaState.awaitingComboChoice = true;
    arenaState.locked = true;

    const grid = document.getElementById('battle-options-grid');
    const picker = document.getElementById('battle-combo-picker');
    const btnsWrap = document.getElementById('battle-combo-buttons');
    if (!grid || !picker || !btnsWrap) return;

    grid.classList.add('hidden');
    picker.classList.remove('hidden');
    btnsWrap.innerHTML = '';

    const combos = arenaState.hero.superCombos || [];
    combos.forEach((combo, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `combo-choice-btn combo-opt-${idx}`;
      btn.innerHTML = `
        <span class="combo-choice-title">${escapeHtml(combo.label)}</span>
        <span class="combo-choice-meta">${escapeHtml(combo.desc)} • <strong>${combo.damage} HP</strong></span>
      `;
      btn.addEventListener('click', () => executeSuperCombo(idx));
      btnsWrap.appendChild(btn);
    });

    updateBattleHud();
  }

  function executeSuperCombo(comboIdx) {
    if (!arenaState.active || !arenaState.awaitingComboChoice || !arenaState.hero) return;
    arenaState.awaitingComboChoice = false;
    arenaState.specialCharge = 0;

    const picker = document.getElementById('battle-combo-picker');
    if (picker) picker.classList.add('hidden');

    const combo = arenaState.hero.superCombos[comboIdx] || arenaState.hero.superCombos[0];
    const isWizard = arenaState.selectedGame === 'wizard';
    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');
    const colors = combo.colors || ['#38BDF8', '#FDE047', '#FFFFFF'];

    resetActorAnims(playerActor);
    void playerActor.offsetWidth;
    if (combo.pose) setPlayerPose(combo.pose);
    spawnVfx(combo.label + '!', 'super', 'center');

    const applyFinalSuperDamage = (delayMs) => {
      setTimeout(() => {
        if (!arenaState.active) return;
        arenaState.enemyHp = Math.max(0, arenaState.enemyHp - combo.damage);
        resetActorAnims(enemyActor);
        void enemyActor.offsetWidth;
        enemyActor.classList.add('anim-hurt');
        triggerStageShake(true);
        BattleVfxCanvas.spawnShockwave(0.73, 0.50, colors[0], 86);
        BattleVfxCanvas.spawnSparks(0.73, 0.50, colors, 54, 1.45);
        spawnVfx(`-${combo.damage} HP`, 'super-dmg', 'enemy');
        updateBattleHud();
      }, delayMs);
    };

    // 6 unikátních prodloužených filmových Super komb (~1,45 s)
    if (combo.vfxType === 'quake') {
      // 💥 ZEMĚTŘESENÍ / 💎 KRYSTALOVÁ NOVA: vysoký skok -> tvrdý dopad -> trhliny v zemi + létající kameny + 3 vlny!
      playerActor.classList.add('anim-super-leap-slam');
      BattleVfxCanvas.spawnChargeGlow(0.30, 0.70, colors[0], '#FFFFFF');
      SoundSystem.playKick();

      setTimeout(() => {
        if (!arenaState.active) return;
        SoundSystem.playSuperHit();
        triggerStageRumble();
        triggerStageFlash('flash-super');
        BattleVfxCanvas.spawnFissures(colors[0], colors[1]);
        BattleVfxCanvas.spawnDebris([colors[0], colors[1], '#475569', '#FFFFFF'], 24);
        BattleVfxCanvas.spawnShockwave(0.45, 0.86, colors[0], 115);
      }, 320);

      setTimeout(() => {
        if (!arenaState.active) return;
        SoundSystem.playEnemyHit();
        BattleVfxCanvas.spawnShockwave(0.65, 0.84, colors[1], 95);
        BattleVfxCanvas.spawnDebris([colors[0], colors[2], '#64748B'], 14);
      }, 580);

      applyFinalSuperDamage(740);
    } else if (combo.vfxType === 'hadouken') {
      // ⚡ HADOUKEN / 🔥 INFERNO VLNA: nabíjení koule -> obří energetický paprsek přes celou arénu!
      playerActor.classList.add('anim-super');
      BattleVfxCanvas.spawnChargeGlow(0.32, 0.50, colors[0], colors[1]);
      SoundSystem.playSpell();

      setTimeout(() => {
        if (!arenaState.active) return;
        SoundSystem.playSuperHit();
        triggerStageFlash('flash-super');
        BattleVfxCanvas.spawnMegaBeam(colors[0], colors[1], 36);
        BattleVfxCanvas.spawnOrb(false, colors[0], '#FFFFFF', 26, true);
      }, 340);

      applyFinalSuperDamage(620);
    } else if (combo.vfxType === 'patronus') {
      // 🦌 EXPECTO PATRONUM: magické nabití -> zářící stříbrný paprsek + blesky + záplava hvězd!
      playerActor.classList.add('anim-super');
      BattleVfxCanvas.spawnChargeGlow(0.30, 0.50, '#38BDF8', '#FFFFFF');
      BattleVfxCanvas.spawnShockwave(0.30, 0.52, '#BAE6FD', 54);
      SoundSystem.playSuperSpell();

      setTimeout(() => {
        if (!arenaState.active) return;
        triggerStageFlash('flash-patronus');
        BattleVfxCanvas.spawnMegaBeam('#38BDF8', '#FFFFFF', 38);
        BattleVfxCanvas.spawnLightning(false, '#E0F2FE', '#FFFFFF', 5);
        BattleVfxCanvas.spawnOrb(false, '#BAE6FD', '#FFFFFF', 26, true);
      }, 340);

      setTimeout(() => {
        if (!arenaState.active) return;
        BattleVfxCanvas.spawnLightning(false, '#38BDF8', '#FFFFFF', 4);
      }, 540);

      applyFinalSuperDamage(660);
    } else if (combo.vfxType === 'meteor') {
      // ☄️ METEORICKÝ DÉŠŤ / 🔥 DRAČÍ SALTO / 🌟 HVĚZDNÁ NOVA: 5 padajících meteorů s explozemi!
      playerActor.classList.add(combo.anim || 'anim-wiz-leap');
      if (isWizard) SoundSystem.playSuperSpell();
      else SoundSystem.playSuperHit();

      [0, 160, 320, 480, 640].forEach((d, i) => {
        setTimeout(() => {
          if (!arenaState.active) return;
          const col = colors[i % colors.length];
          BattleVfxCanvas.spawnOrb(false, col, '#FFFFFF', 18, true, { x: 0.25 + i * 0.08, y: 0.02 }, { x: 0.64 + i * 0.035, y: 0.56 });
          setTimeout(() => {
            if (!arenaState.active) return;
            SoundSystem.playPunch();
            triggerStageShake(i === 4);
            BattleVfxCanvas.spawnShockwave(0.68 + (i % 3) * 0.04, 0.54, col, 52);
            BattleVfxCanvas.spawnSparks(0.70, 0.52, colors, 18, 1.15);
            if (i === 2) triggerStageFlash('flash-super');
          }, 190);
        }, d);
      });

      applyFinalSuperDamage(860);
    } else if (combo.vfxType === 'cross-storm') {
      // ⚔️ BLESKOVÝ PRŮLET: 6 rychlých křížových seků katanou -> finální X-exploze!
      playerActor.classList.add('anim-hero-teleport-slash');
      triggerStageFlash('flash-patronus');

      [70, 180, 290, 400, 510, 620].forEach((d, i) => {
        setTimeout(() => {
          if (!arenaState.active) return;
          SoundSystem.playPunch();
          const ox = 0.66 + (i % 3) * 0.05;
          const oy = 0.36 + (i % 2) * 0.22;
          BattleVfxCanvas.spawnCrossSlash(ox, oy, colors[i % colors.length], 58);
          BattleVfxCanvas.spawnSparks(ox, oy, colors, 14, 1.0);
          resetActorAnims(enemyActor);
          void enemyActor.offsetWidth;
          enemyActor.classList.add('anim-hurt');
        }, d);
      });

      setTimeout(() => {
        if (!arenaState.active) return;
        SoundSystem.playSuperHit();
        triggerStageFlash('flash-super');
        BattleVfxCanvas.spawnCrossSlash(0.72, 0.48, '#FFFFFF', 84);
      }, 740);

      applyFinalSuperDamage(780);
    } else {
      // 🌩️ BOUŘE KLADIVA / ❄️ LEDOVÁ BOUŘE / 🌪️ DRAČÍ TORNÁDO: 5 masivních blesků z nebe!
      playerActor.classList.add(combo.anim || 'anim-super');
      if (isWizard) SoundSystem.playSuperSpell();
      else SoundSystem.playSuperHit();

      [60, 210, 360, 510, 660].forEach((d, i) => {
        setTimeout(() => {
          if (!arenaState.active) return;
          const col = colors[i % colors.length];
          const tx = 0.62 + i * 0.045;
          BattleVfxCanvas.spawnSkyLightning(tx, col, '#FFFFFF', 5.2);
          BattleVfxCanvas.spawnShockwave(tx, 0.80, col, 58);
          BattleVfxCanvas.spawnSparks(tx, 0.56, colors, 18, 1.15);
          SoundSystem.playKick();
          triggerStageShake(i === 4);
          if (i === 0 || i === 4) triggerStageFlash('flash-patronus');
        }, d);
      });

      applyFinalSuperDamage(780);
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
    }, 1480);
  }

  // =========================================================================
  // 8. VIZUÁLNÍ EFEKTY A PRŮBĚH ODPOVĚDI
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
    stage.classList.remove('stage-shake', 'stage-shake-strong', 'stage-rumble');
    void stage.offsetWidth;
    stage.classList.add(strong ? 'stage-shake-strong' : 'stage-shake');
    setTimeout(() => { stage.classList.remove('stage-shake', 'stage-shake-strong'); }, 420);
  }

  function triggerStageRumble() {
    const stage = document.getElementById('battle-stage');
    if (!stage) return;
    stage.classList.remove('stage-shake', 'stage-shake-strong', 'stage-rumble');
    void stage.offsetWidth;
    stage.classList.add('stage-rumble');
    setTimeout(() => { stage.classList.remove('stage-rumble'); }, 860);
  }

  const ALL_ACTOR_ANIMS = [
    'anim-sf-double-jab', 'anim-sf-uppercut', 'anim-sf-roundhouse',
    'anim-sf-flying-kick', 'anim-sf-somersault', 'anim-sf-tornado-combo',
    'anim-hero-dash-strike', 'anim-hero-teleport-slash', 'anim-hero-hammer-slam',
    'anim-super-leap-slam',
    'anim-wiz-cast', 'anim-wiz-leap', 'anim-wiz-spin-cast', 'anim-super',
    'anim-enemy-attack', 'anim-enemy-dash', 'anim-enemy-double', 'anim-enemy-teleport',
    'anim-enemy-jump-slam', 'anim-enemy-swoop', 'anim-enemy-beam',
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

    const CORRECT_ACTION_DELAY = 480;
    const WRONG_ACTION_DELAY = 650;

    if (chosen && chosen.isCorrect) {
      arenaState.correctCount += 1;
      arenaState.combo += 1;
      if (arenaState.combo > arenaState.maxCombo) arenaState.maxCombo = arenaState.combo;
      arenaState.specialCharge += 1;

      if (buttons[optionIdx]) buttons[optionIdx].classList.add('is-correct');
      SoundSystem.playGood();

      // Při 3. správné odpovědi v řadě nabídneme výběr ze 2 Super komb!
      if (arenaState.specialCharge >= 3) {
        setTimeout(() => {
          if (!arenaState.active) return;
          showSuperComboPicker();
        }, CORRECT_ACTION_DELAY);
        return;
      }

      const damage = Math.min(14, 10 + (arenaState.combo - 1));
      const move = pickNonRepeatingMove(arenaState.hero.moves);

      setTimeout(() => {
        if (!arenaState.active) return;

        if (isWizard) {
          SoundSystem.playSpell();
        } else if (move.pose === 'kick' && typeof SoundSystem.playKick === 'function') {
          SoundSystem.playKick();
        } else {
          SoundSystem.playPunch();
        }

        resetActorAnims(playerActor);
        void playerActor.offsetWidth;
        if (move.pose) setPlayerPose(move.pose);
        playerActor.classList.add(move.anim);

        if (move.secondPose) {
          setTimeout(() => { if (arenaState.active) setPlayerPose(move.secondPose); }, 220);
        }

        // Projektil / paprsek pro kouzla a bleskové útoky
        if (move.vfx === 'lightning') {
          BattleVfxCanvas.spawnLightning(false, move.colors[0], '#FFFFFF', 3.8);
        } else if (move.vfx === 'fireball') {
          BattleVfxCanvas.spawnOrb(false, '#F97316', '#FEF08A', 16, false);
        } else if (move.vfx === 'starburst') {
          BattleVfxCanvas.spawnLightning(false, '#FDE047', '#FFFFFF', 3.5);
          triggerStageFlash('flash-super');
        } else if (move.vfx === 'orb') {
          BattleVfxCanvas.spawnOrb(false, move.colors[0], '#FFFFFF', 15, false);
        }

        const hit1Time = move.doubleHit ? 150 : 190;
        setTimeout(() => {
          if (!arenaState.active) return;
          if (move.vfx === 'uppercut') {
            BattleVfxCanvas.spawnSlashArc(0.70, 0.48, move.colors[0], true);
          } else if (move.vfx === 'kick-arc') {
            BattleVfxCanvas.spawnSlashArc(0.70, 0.46, move.colors[0], false);
          } else if (move.vfx === 'cross-slash') {
            BattleVfxCanvas.spawnCrossSlash(0.72, 0.48, move.colors[0]);
          } else if (move.vfx === 'shockwave') {
            BattleVfxCanvas.spawnShockwave(0.72, 0.54, move.colors[0], 60);
          } else if (move.vfx === 'slash') {
            BattleVfxCanvas.spawnSlashArc(0.71, 0.48, move.colors[0], false);
          } else {
            BattleVfxCanvas.spawnShockwave(0.72, 0.50, move.colors[0], 50);
          }

          BattleVfxCanvas.spawnSparks(0.73, 0.48, move.colors, 24, 1.05);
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
            BattleVfxCanvas.spawnShockwave(0.74, 0.46, move.colors[0], 50);
            BattleVfxCanvas.spawnSparks(0.74, 0.46, move.colors, 24, 1.15);
            triggerStageShake(true);
            spawnVfx(move.name, 'callout', 'center');
            spawnVfx(`-${half2} HP`, 'super-dmg', 'enemy');
            updateBattleHud();
          }, 340);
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
      // ŠPATNÁ ODPOVĚĎ -> nejprve zvýrazníme správnou odpověď, pak soupeř zaútočí svým stylem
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

        const opp = arenaState.opponent;
        resetActorAnims(enemyActor);
        void enemyActor.offsetWidth;
        enemyActor.classList.add((opp && opp.attackAnim) || 'anim-enemy-dash');

        const eColor = opp ? opp.attackColor : '#EF4444';
        if (opp && opp.attackStyle === 'lightning') {
          BattleVfxCanvas.spawnLightning(true, eColor, '#FFFFFF', 3.5);
        } else if (opp && (opp.attackStyle === 'fireball' || opp.attackStyle === 'orb')) {
          BattleVfxCanvas.spawnOrb(true, eColor, '#FEF08A', 15, false);
        } else if (opp && opp.attackStyle === 'cross-slash') {
          BattleVfxCanvas.spawnCrossSlash(0.28, 0.50, eColor);
        } else if (opp && opp.attackStyle === 'shockwave') {
          BattleVfxCanvas.spawnShockwave(0.32, 0.78, eColor, 68);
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

          BattleVfxCanvas.spawnShockwave(0.27, 0.50, eColor, 46);
          BattleVfxCanvas.spawnSparks(0.27, 0.50, [eColor, '#FCA5A5', '#FFFFFF'], 20, 1);

          spawnVfx(`-${arenaState.enemyDamage} HP`, 'player-dmg', 'player');
          updateBattleHud();
        }, 200);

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
    arenaState.awaitingComboChoice = false;

    const playerActor = document.getElementById('battle-player-actor');
    const enemyActor = document.getElementById('battle-enemy-actor');
    const isWizard = arenaState.selectedGame === 'wizard';

    resetActorAnims(playerActor);
    resetActorAnims(enemyActor);

    if (isVictory) {
      if (isWizard) {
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
      if (isWizard) state.data.gameStats.wizardWins = (state.data.gameStats.wizardWins || 0) + 1;
      else state.data.gameStats.fighterWins = (state.data.gameStats.fighterWins || 0) + 1;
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
      ? `⚔️ Další soupeř (-${MINIGAME_COST} ⚡)`
      : `🔋 Nedostatek energie (${state.data.energy || 0}/${MINIGAME_COST} ⚡)`;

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
  // 9. EVENT LISTENERS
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
          arenaState.awaitingComboChoice = false;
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
      if (state.activeView !== 'view-arena-battle' || !arenaState.active) return;
      if (arenaState.awaitingComboChoice) {
        if (e.key === '1') executeSuperCombo(0);
        else if (e.key === '2') executeSuperCombo(1);
        return;
      }
      if (arenaState.locked) return;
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
