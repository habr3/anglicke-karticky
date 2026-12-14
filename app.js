/**
 * SLOVÍČKA - Angličtina pro děti (10+)
 * Kompletní aplikační logika se Spaced Repetition, výslovností a zálohováním
 */

// ==========================================================================
// 1. VÝCHOZÍ DATA A INICIALIZACE
// ==========================================================================

const DEFAULT_CHAPTERS = [];
const LEGACY_DEMO_CHAPTER_IDS = new Set(["chap_animals", "chap_food", "chap_school"]);
const DEFAULT_GEMINI_KEY = "";
const MAX_ENERGY = 100;
const MINIGAME_COST = 10;

class AppState {
  constructor() {
    this.storageKey = "slovicka_data_v2";
    this.data = this.loadData();
    this.activeView = "view-dashboard";
    
    // Practice Session State
    this.currentPractice = {
      chapterId: null, // null = all chapters
      mode: "cz-en", // 'cz-en', 'en-cz', 'random'
      autoTts: false, // Nativně vypnuto
      maxCount: 10,
      queue: [],
      currentIndex: 0,
      results: { good: 0, medium: 0, bad: 0 },
      isFlipped: false
    };

    // Editing State
    this.editingChapterId = null;
    this.selectedEmoji = "📘";
  }

  loadData() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.checkDayStreak(parsed);
        let changed = false;
        if (typeof parsed.geminiApiKey !== "string") {
          parsed.geminiApiKey = "";
          changed = true;
        }
        if (Array.isArray(parsed.chapters)) {
          const filteredChapters = parsed.chapters.filter(c => !LEGACY_DEMO_CHAPTER_IDS.has(c.id));
          if (filteredChapters.length !== parsed.chapters.length) {
            parsed.chapters = filteredChapters;
            changed = true;
          }
          parsed.chapters.forEach(chap => {
            if (Array.isArray(chap.words)) {
              chap.words.forEach(w => {
                const newCz = normalizeAllCaps(w.cz);
                const newEn = normalizeAllCaps(w.en);
                if (newCz !== w.cz || newEn !== w.en) {
                  w.cz = newCz;
                  w.en = newEn;
                  changed = true;
                }
              });
            }
          });
        }
        if (!parsed.dailyHistory || typeof parsed.dailyHistory !== "object") {
          parsed.dailyHistory = {};
          changed = true;
        }
        if (typeof parsed.energy !== "number" || Number.isNaN(parsed.energy)) {
          parsed.energy = 0;
          changed = true;
        } else {
          const clamped = Math.max(0, Math.min(MAX_ENERGY, Math.round(parsed.energy)));
          if (clamped !== parsed.energy) {
            parsed.energy = clamped;
            changed = true;
          }
        }
        if (!parsed.gameStats || typeof parsed.gameStats !== "object") {
          parsed.gameStats = { fighterWins: 0, wizardWins: 0, totalGamesPlayed: 0, bestCombo: 0 };
          changed = true;
        }
        if (parsed.todayDate && parsed.todayCount > 0 && !parsed.dailyHistory[parsed.todayDate]) {
          parsed.dailyHistory[parsed.todayDate] = {
            total: parsed.todayCount,
            good: parsed.todayCount,
            medium: 0,
            bad: 0
          };
          changed = true;
        }
        if (changed) {
          this.saveData(parsed);
        }
        return parsed;
      }
    } catch (e) {
      console.warn("Chyba při načítání z LocalStorage:", e);
    }
    const initial = {
      chapters: [...DEFAULT_CHAPTERS],
      todayDate: this.getTodayDateString(),
      todayCount: 0,
      dailyHistory: {},
      energy: 0,
      gameStats: { fighterWins: 0, wizardWins: 0, totalGamesPlayed: 0, bestCombo: 0 },
      googleSheetsUrl: "",
      googleSheetsPin: "",
      geminiApiKey: ""
    };
    this.saveData(initial);
    return initial;
  }

  saveData(dataToSave = this.data) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(dataToSave));
    } catch (e) {
      console.error("Chyba při ukládání do LocalStorage:", e);
    }
  }

  formatDateString(d = new Date()) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  getTodayDateString() {
    return this.formatDateString(new Date());
  }

  checkDayStreak(data) {
    const today = this.getTodayDateString();
    if (data.todayDate !== today) {
      data.todayDate = today;
      data.todayCount = 0;
    }
  }

  incrementTodayCount(ratingValue = 0) {
    this.checkDayStreak(this.data);
    const today = this.getTodayDateString();
    this.data.todayCount += 1;

    if (!this.data.dailyHistory || typeof this.data.dailyHistory !== "object") {
      this.data.dailyHistory = {};
    }
    if (!this.data.dailyHistory[today]) {
      this.data.dailyHistory[today] = { total: 0, good: 0, medium: 0, bad: 0 };
    }
    const entry = this.data.dailyHistory[today];
    entry.total = Math.max((entry.total || 0) + 1, this.data.todayCount);
    if (ratingValue === 3) entry.good = (entry.good || 0) + 1;
    else if (ratingValue === 2) entry.medium = (entry.medium || 0) + 1;
    else if (ratingValue === 1) entry.bad = (entry.bad || 0) + 1;

    this.saveData();
    updateHeaderStats();
  }

  addEnergy(amount) {
    const prev = typeof this.data.energy === "number" ? this.data.energy : 0;
    const next = Math.max(0, Math.min(MAX_ENERGY, prev + Math.max(0, Math.round(amount))));
    this.data.energy = next;
    this.saveData();
    updateHeaderStats();
    return { added: next - prev, rawEarned: Math.max(0, Math.round(amount)), total: next, isFull: next >= MAX_ENERGY };
  }

  spendEnergy(cost) {
    const current = typeof this.data.energy === "number" ? this.data.energy : 0;
    if (current < cost) return false;
    this.data.energy = Math.max(0, current - cost);
    this.saveData();
    updateHeaderStats();
    return true;
  }
}

const state = new AppState();

// ==========================================================================
// 2. AUDIO (ZVUKOVÉ EFEKTY A VÝSLOVNOST TEXT-TO-SPEECH)
// ==========================================================================

const SoundSystem = {
  audioCtx: null,
  noiseBuffer: null,

  init() {
    if (!this.audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    if (this.audioCtx && !this.noiseBuffer) {
      const sampleRate = this.audioCtx.sampleRate;
      const length = Math.floor(sampleRate * 1.0);
      const buffer = this.audioCtx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      // Měkčí růžový/filtrovaný šum pro přirozenější údery a kouzelný vítr
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 2.2));
      }
      this.noiseBuffer = buffer;
    }
  },

  // Základní tón s měkkým náběhem a filtrem (bez ostrého "pípání")
  playTone(freq, type = 'sine', duration = 0.15, gainVal = 0.1, delay = 0, endFreq = null) {
    try {
      this.init();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime + delay;
      const osc = this.audioCtx.createOscillator();
      const filter = this.audioCtx.createBiquadFilter();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(type === 'sawtooth' || type === 'square' ? 1800 : 4200, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  },

  // Filtrovaný šumový impuls (úder rukavicí, švihnutí, kouzelný závan)
  playNoiseBurst(duration = 0.12, filterFreq = 1200, filterType = 'bandpass', q = 1.2, gainVal = 0.16, delay = 0, endFreq = null) {
    try {
      this.init();
      if (!this.audioCtx || !this.noiseBuffer) return;
      const now = this.audioCtx.currentTime + delay;
      const src = this.audioCtx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, now);
      if (endFreq && endFreq > 0) {
        filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      filter.Q.setValueAtTime(q, now);

      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);
      src.start(now);
      src.stop(now + duration + 0.02);
    } catch (e) {}
  },

  // Jemný zvuk otočení kartičky (šustnutí papíru)
  playFlip() {
    this.playNoiseBurst(0.07, 2200, 'bandpass', 1.4, 0.08, 0, 1100);
    this.playTone(420, 'triangle', 0.06, 0.04, 0, 520);
  },

  // Marimba / kalimba příjemné tóny pro kartičky
  playGood() {
    this.playTone(523.25, 'triangle', 0.16, 0.12, 0);
    this.playTone(1046.5, 'sine', 0.12, 0.04, 0);
    this.playTone(659.25, 'triangle', 0.22, 0.13, 0.085);
    this.playTone(1318.5, 'sine', 0.16, 0.04, 0.085);
  },

  playMedium() {
    this.playTone(440, 'triangle', 0.18, 0.1, 0);
    this.playTone(880, 'sine', 0.1, 0.03, 0);
  },

  playBad() {
    this.playTone(230, 'triangle', 0.2, 0.11, 0, 155);
    this.playNoiseBurst(0.09, 450, 'lowpass', 0.8, 0.07, 0);
  },

  // Slavnostní fanfára (vrstvený akord + zvonkohra)
  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      const t = idx * 0.115;
      this.playTone(freq, 'triangle', 0.34, 0.13, t);
      this.playTone(freq * 2, 'sine', 0.22, 0.045, t + 0.01);
    });
    this.playTone(261.63, 'sine', 0.55, 0.12, 0.34);
  },

  // Street Fighter: švihnutí + hluboký basový dopad + úder rukavicí
  playPunch() {
    this.playNoiseBurst(0.08, 600, 'bandpass', 1.0, 0.12, 0, 1800); // švih
    this.playTone(175, 'sine', 0.13, 0.26, 0.035, 42); // basový úder
    this.playTone(110, 'triangle', 0.09, 0.14, 0.035, 38);
    this.playNoiseBurst(0.085, 1350, 'bandpass', 1.1, 0.22, 0.035, 520); // plesk/náraz
  },

  // Street Fighter: vysoký kop / salto (silnější švih + tvrdší dopad)
  playKick() {
    this.playNoiseBurst(0.12, 420, 'bandpass', 1.4, 0.15, 0, 2100); // vzdušný švih nohou
    this.playTone(210, 'sine', 0.16, 0.28, 0.055, 36); // silný kop
    this.playNoiseBurst(0.11, 1600, 'bandpass', 0.9, 0.24, 0.055, 420);
  },

  // Street Fighter: Hadouken Super (nabití energie + silný výboj + basový výbuch)
  playSuperHit() {
    this.playNoiseBurst(0.22, 350, 'bandpass', 1.8, 0.16, 0, 2600); // nabití
    this.playTone(196, 'triangle', 0.22, 0.14, 0, 440);
    this.playTone(150, 'sine', 0.38, 0.3, 0.16, 30); // sub-bass exploze
    this.playNoiseBurst(0.28, 1200, 'lowpass', 1.0, 0.26, 0.16, 260);
    this.playTone(587.33, 'triangle', 0.26, 0.09, 0.18, 293.66);
  },

  // Wizard Fighter: kouzelná harfa + třpytivý závan větru
  playSpell() {
    this.playNoiseBurst(0.18, 3200, 'highpass', 0.7, 0.08, 0, 6200); // magický prach
    const arp = [587.33, 739.99, 880, 1174.66]; // D dur třpytivý akord
    arp.forEach((f, i) => {
      const t = i * 0.042;
      this.playTone(f, 'sine', 0.26, 0.1, t);
      this.playTone(f * 2, 'triangle', 0.14, 0.035, t + 0.01);
    });
  },

  // Wizard Fighter: Expecto Patronum (sborový teplý akord + kaskáda hvězd)
  playSuperSpell() {
    this.playNoiseBurst(0.45, 2400, 'bandpass', 1.2, 0.12, 0, 5800);
    const gliss = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
    gliss.forEach((f, i) => {
      const t = i * 0.048;
      this.playTone(f, 'sine', 0.42, 0.11, t);
      this.playTone(f * 1.5, 'triangle', 0.25, 0.03, t + 0.015);
    });
    // Teplý základní akord
    this.playTone(261.63, 'sine', 0.55, 0.14, 0.05);
    this.playTone(329.63, 'sine', 0.55, 0.1, 0.05);
    this.playTone(392.0, 'sine', 0.55, 0.1, 0.05);
  },

  // Zásah od soupeře (hluboký tupý náraz)
  playEnemyHit() {
    this.playTone(135, 'sine', 0.18, 0.26, 0, 38);
    this.playNoiseBurst(0.14, 650, 'lowpass', 1.0, 0.2, 0, 220);
    this.playTone(185, 'triangle', 0.14, 0.11, 0.02, 85);
  },

  // Porážka (jemný sestupný akord)
  playDefeat() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((f, i) => {
      this.playTone(f, 'triangle', 0.3, 0.11, i * 0.15, f * 0.96);
    });
  },

  // Anglická výslovnost (Web Speech API) - maximálně kompatibilní a spolehlivá
  speakEnglish(text) {
    if (!('speechSynthesis' in window)) {
      console.warn("SpeechSynthesis není tímto zařízením podporována.");
      return;
    }
    try {
      // Vyčistíme text od případných závorek výslovnosti a znaků
      const cleanText = text
        .replace(/\[.*?\]/g, '')
        .replace(/\/.*?\//g, '')
        .replace(/[\(\)\/\\]/g, '')
        .trim();

      if (!cleanText) return;

      // Zastavíme předchozí přehrávání
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-US';
      utterance.rate = 0.88; // Zřetelnější tempo pro děti
      utterance.pitch = 1.0;

      // Zkusíme najít nejvhodnější anglický hlas (en-US / en-GB)
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const enVoice = voices.find(v => v.lang === 'en-US' || v.lang === 'en_US' || (v.lang && v.lang.startsWith('en')));
        if (enVoice) {
          utterance.voice = enVoice;
        }
      }

      // Workaround pro Chrome/macOS: krátké zpoždění po cancel() zajistí spolehlivé spuštění
      setTimeout(() => {
        window.speechSynthesis.speak(utterance);
      }, 50);
    } catch (err) {
      console.warn("TTS error:", err);
    }
  }
};

// Přednačtení hlasů v prohlížeči (Chrome načítá hlasy asynchronně)
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    try { window.speechSynthesis.getVoices(); } catch (e) {}
  };
}

// ==========================================================================
// 3. NAVIGACE MEZI OBRAZOVKAMI
// ==========================================================================

function showView(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    state.activeView = viewId;
    window.scrollTo(0, 0);
  }

  if (viewId === 'view-dashboard') {
    renderDashboard();
  } else if (viewId === 'view-arena-lobby' && window.MinigameArena) {
    window.MinigameArena.renderLobby();
  }
}

function updateHeaderStats() {
  state.checkDayStreak(state.data);
  const todayEl = document.getElementById('stat-today-count');
  if (todayEl) todayEl.textContent = state.data.todayCount;

  const energy = typeof state.data.energy === 'number' ? state.data.energy : 0;
  const pct = Math.max(0, Math.min(100, Math.round((energy / MAX_ENERGY) * 100)));

  const energyCountEl = document.getElementById('stat-energy-count');
  if (energyCountEl) energyCountEl.textContent = energy;

  const headerBatteryFill = document.getElementById('header-battery-fill');
  if (headerBatteryFill) headerBatteryFill.style.width = `${pct}%`;

  const headerBatteryBtn = document.getElementById('btn-open-arena');
  if (headerBatteryBtn) {
    headerBatteryBtn.classList.toggle('is-ready', energy >= MINIGAME_COST);
  }

  const dashEnergyText = document.getElementById('dashboard-energy-text');
  if (dashEnergyText) dashEnergyText.textContent = `${energy} / ${MAX_ENERGY} ⚡`;

  const dashBatteryFill = document.getElementById('dashboard-battery-fill');
  if (dashBatteryFill) dashBatteryFill.style.width = `${pct}%`;

  const dashArenaHint = document.getElementById('dashboard-arena-hint');
  if (dashArenaHint) {
    if (energy >= MINIGAME_COST) {
      const gamesReady = Math.floor(energy / MINIGAME_COST);
      if (gamesReady === 1) {
        dashArenaHint.textContent = "Máš nabito na 1 souboj! Vyber si hru.";
      } else if (gamesReady <= 4) {
        dashArenaHint.textContent = `Máš nabito na ${gamesReady} souboje! Vyber si hru.`;
      } else {
        dashArenaHint.textContent = `Máš nabito na ${gamesReady} soubojů! Vyber si hru.`;
      }
    } else {
      const missing = MINIGAME_COST - energy;
      dashArenaHint.textContent = `Procvič lekci a doplň ještě ${missing} ⚡ pro vstup do souboje.`;
    }
  }
}

function renderStatsModal() {
  state.checkDayStreak(state.data);
  const history = state.data.dailyHistory || {};
  const dayNames = ["Ne", "Po", "Út", "St", "Čt", "Pá", "So"];
  const days = [];
  const now = new Date();

  let weekTotal = 0;
  let activeDays = 0;
  let weekGood = 0;
  let weekMedium = 0;
  let weekBad = 0;

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = state.formatDateString(d);
    const entry = history[key] || { total: 0, good: 0, medium: 0, bad: 0 };
    const count = i === 0 ? Math.max(entry.total || 0, state.data.todayCount || 0) : (entry.total || 0);

    weekTotal += count;
    if (count > 0) activeDays += 1;
    weekGood += entry.good || 0;
    weekMedium += entry.medium || 0;
    weekBad += entry.bad || 0;

    days.push({
      key,
      isToday: i === 0,
      dayLabel: i === 0 ? "Dnes" : dayNames[d.getDay()],
      dateLabel: `${d.getDate()}.${d.getMonth() + 1}.`,
      count
    });
  }

  const maxCount = Math.max(10, ...days.map(d => d.count));

  document.getElementById('stats-today-total').textContent = state.data.todayCount || 0;
  document.getElementById('stats-week-total').textContent = weekTotal;
  document.getElementById('stats-active-days').textContent = `${activeDays} / 7`;
  document.getElementById('stats-week-good').textContent = weekGood;
  document.getElementById('stats-week-medium').textContent = weekMedium;
  document.getElementById('stats-week-bad').textContent = weekBad;

  const chartEl = document.getElementById('stats-weekly-chart');
  if (chartEl) {
    chartEl.innerHTML = "";
    days.forEach(day => {
      const heightPercent = day.count > 0 ? Math.max(10, Math.round((day.count / maxCount) * 100)) : 0;
      const col = document.createElement('div');
      col.className = `chart-day-col${day.isToday ? ' is-today' : ''}`;
      col.innerHTML = `
        <span class="chart-day-count">${day.count}</span>
        <div class="chart-bar-track">
          <div class="chart-bar-fill${day.count === 0 ? ' is-zero' : ''}" style="height: ${heightPercent}%;"></div>
        </div>
        <span class="chart-day-label">${day.dayLabel}</span>
        <span class="chart-day-date">${day.dateLabel}</span>
      `;
      chartEl.appendChild(col);
    });
  }
}

// ==========================================================================
// 4. LOGIKA DASHBOARDU (PŘEHLED KAPITOL)
// ==========================================================================

function calculateChapterMastery(words) {
  if (!words || words.length === 0) return 0;
  // Úroveň 0-5. Maximální skóre je words.length * 5
  const totalScore = words.reduce((sum, w) => sum + (w.level || 0), 0);
  const maxScore = words.length * 5;
  return Math.round((totalScore / maxScore) * 100);
}

function calculateOverallStats() {
  let totalWords = 0;
  let totalScore = 0;
  state.data.chapters.forEach(ch => {
    totalWords += ch.words.length;
    totalScore += ch.words.reduce((sum, w) => sum + (w.level || 0), 0);
  });
  const maxScore = totalWords * 5;
  const masteryPercent = totalWords > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  return { totalWords, masteryPercent };
}

function getChapterTimestamp(chap, fallbackIndex = 0) {
  if (chap && typeof chap.createdAt === 'number') {
    return chap.createdAt;
  }
  if (chap && typeof chap.id === 'string') {
    const match = chap.id.match(/^chap_(\d+)$/);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  // Výchozí kapitoly mají stabilní pořadí podle původního indexu (Unit 1 nejstarší, Unit 3 novější)
  return fallbackIndex + 1;
}

function getChaptersNewestFirst() {
  return state.data.chapters
    .map((chap, idx) => ({ chap, ts: getChapterTimestamp(chap, idx) }))
    .sort((a, b) => b.ts - a.ts)
    .map(item => item.chap);
}

function renderDashboard() {
  updateHeaderStats();
  const { totalWords, masteryPercent } = calculateOverallStats();
  const sortedChapters = getChaptersNewestFirst();

  document.getElementById('hero-mastery-percent').textContent = `${masteryPercent} %`;
  document.getElementById('hero-words-count').textContent = `${totalWords} slovíček celkem`;
  document.getElementById('hero-progress-fill').style.width = `${masteryPercent}%`;
  document.getElementById('chapter-count-badge').textContent = sortedChapters.length;

  const container = document.getElementById('chapters-list');
  container.innerHTML = "";

  if (sortedChapters.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className = "chapter-card";
    emptyCard.style.textAlign = "center";
    emptyCard.style.padding = "28px 20px";
    emptyCard.innerHTML = `
      <div style="font-size: 2.2rem; margin-bottom: 4px;">📘</div>
      <h3 style="font-size: 1.05rem; font-weight: 800;">Zatím zde nemáte žádné kapitoly</h3>
      <p class="chapter-sub-meta">Klikněte výše na <strong>➕ Nová kapitola</strong> (nebo si načtěte zálohu z Google Tabulky v ⚙️).</p>
    `;
    container.appendChild(emptyCard);
    return;
  }

  sortedChapters.forEach(chap => {
    const mastery = calculateChapterMastery(chap.words);
    const card = document.createElement('div');
    card.className = "chapter-card";
    card.innerHTML = `
      <div class="chapter-card-top">
        <div class="chapter-info-left">
          <div class="chapter-icon-badge">${chap.icon || "📘"}</div>
          <div class="chapter-title-group">
            <h3>${escapeHtml(chap.title)}</h3>
            <div class="chapter-sub-meta">${chap.words.length} slovíček</div>
          </div>
        </div>
        <button class="btn-icon-more" data-edit-chapter="${chap.id}" title="Upravit slovíčka">
          ✏️
        </button>
      </div>

      <div class="chapter-progress-row">
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width: ${mastery}%;"></div>
        </div>
        <span class="chapter-mastery-text">${mastery} %</span>
      </div>

      <div class="chapter-actions-row">
        <button class="btn btn-primary btn-practice-chapter" data-practice-chapter="${chap.id}">
          ▶️ Procvičovat
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  // Event listenery pro tlačítka v kartách
  container.querySelectorAll('[data-practice-chapter]').forEach(btn => {
    btn.addEventListener('click', () => {
      const chapId = btn.getAttribute('data-practice-chapter');
      openSetupView(chapId);
    });
  });

  container.querySelectorAll('[data-edit-chapter]').forEach(btn => {
    btn.addEventListener('click', () => {
      const chapId = btn.getAttribute('data-edit-chapter');
      openChapterEditView(chapId);
    });
  });
}

// ==========================================================================
// 5. NASTAVENÍ PŘED ZKOUŠENÍM (SETUP)
// ==========================================================================

function openSetupView(chapterId = null) {
  state.currentPractice.chapterId = chapterId;
  const titleEl = document.getElementById('setup-title');
  const subEl = document.getElementById('setup-subtitle');

  if (chapterId) {
    const chap = state.data.chapters.find(c => c.id === chapterId);
    titleEl.textContent = `${chap.icon || "📘"} ${chap.title}`;
    subEl.textContent = `Procvičování vybrané kapitoly (${chap.words.length} slovíček)`;
  } else {
    const { totalWords } = calculateOverallStats();
    titleEl.textContent = "🚀 Zkoušet vše";
    subEl.textContent = `Chytrý mix ze všech kapitol (${totalWords} slovíček celkem)`;
  }

  const toggleTts = document.getElementById('toggle-auto-tts');
  if (toggleTts) toggleTts.checked = state.currentPractice.autoTts;

  showView('view-setup');
}

// ==========================================================================
// 6. ZKOUŠENÍ: ALGORITMUS A PRŮBĚH LEKCE
// ==========================================================================

function startPracticeSession() {
  const p = state.currentPractice;
  let wordsPool = [];

  if (p.chapterId) {
    const chap = state.data.chapters.find(c => c.id === p.chapterId);
    if (chap) wordsPool = [...chap.words];
  } else {
    // Všechny kapitoly
    state.data.chapters.forEach(c => {
      wordsPool.push(...c.words);
    });
  }

  if (wordsPool.length === 0) {
    alert("V této kapitole zatím nejsou žádná slovíčka. Přidejte prosím nejprve nějaká slovíčka.");
    return;
  }

  // Seřazení podle algoritmu Spaced Repetition:
  // Slovíčka s nejnižším levelem (0, 1, 2) mají prioritu!
  wordsPool.sort((a, b) => {
    const levelDiff = (a.level || 0) - (b.level || 0);
    if (levelDiff !== 0) return levelDiff;
    return Math.random() - 0.5; // náhodné promíchání v rámci stejného levelu
  });

  // Oříznutí podle zvoleného počtu
  let count = p.maxCount;
  if (count !== 'all') {
    count = parseInt(count, 10);
    wordsPool = wordsPool.slice(0, count);
  }

  // Příprava fronty kartiček
  p.queue = wordsPool.map(w => {
    let dir = p.mode;
    if (dir === 'random') {
      dir = Math.random() > 0.5 ? 'cz-en' : 'en-cz';
    }
    return {
      word: w,
      direction: dir
    };
  });

  p.currentIndex = 0;
  p.results = { good: 0, medium: 0, bad: 0 };
  p.isFlipped = false;

  showView('view-practice');
  renderCurrentCard();
}

function renderCurrentCard() {
  const p = state.currentPractice;
  const cardItem = p.queue[p.currentIndex];
  if (!cardItem) {
    finishPracticeSession();
    return;
  }

  const { word, direction } = cardItem;
  p.isFlipped = false;

  // Header indikátory
  document.getElementById('practice-card-index').textContent = p.currentIndex + 1;
  document.getElementById('practice-card-total').textContent = p.queue.length;
  const progressPercent = Math.round(((p.currentIndex) / p.queue.length) * 100);
  document.getElementById('practice-progress-fill').style.width = `${progressPercent}%`;

  const chapBadge = document.getElementById('practice-chapter-badge');
  if (p.chapterId) {
    const chap = state.data.chapters.find(c => c.id === p.chapterId);
    chapBadge.textContent = chap ? chap.title : "Kapitola";
  } else {
    chapBadge.textContent = "Mix všeho";
  }

  // Karta - Front vs Back podle směru
  const flashcard = document.getElementById('flashcard');
  flashcard.classList.remove('flipped');

  const frontLang = document.getElementById('card-front-lang');
  const frontText = document.getElementById('card-front-text');
  const btnFrontAudio = document.getElementById('btn-front-audio');

  const backLang = document.getElementById('card-back-lang');
  const backText = document.getElementById('card-back-text');
  const btnBackAudio = document.getElementById('btn-back-audio');

  if (direction === 'cz-en') {
    // Přední strana je ČESKY
    frontLang.textContent = "🇨🇿 Česky";
    frontText.textContent = word.cz;
    if (btnFrontAudio) btnFrontAudio.classList.add('hidden');

    // Zadní strana je ANGLICKY (tlačítko pro zvukovou výslovnost)
    backLang.textContent = "🇬🇧 Anglicky";
    backText.textContent = word.en;
    if (btnBackAudio) btnBackAudio.classList.remove('hidden');
  } else {
    // Přední strana je ANGLICKY (tlačítko pro zvukovou výslovnost)
    frontLang.textContent = "🇬🇧 Anglicky";
    frontText.textContent = word.en;
    if (btnFrontAudio) btnFrontAudio.classList.remove('hidden');

    // Zadní strana je ČESKY
    backLang.textContent = "🇨🇿 Česky";
    backText.textContent = word.cz;
    if (btnBackAudio) btnBackAudio.classList.add('hidden');
  }

  // Tlačítka
  document.getElementById('flip-action-panel').classList.remove('hidden');
  document.getElementById('rating-action-panel').classList.add('hidden');
}

function flipCurrentCard() {
  const p = state.currentPractice;
  if (p.isFlipped) return;

  p.isFlipped = true;
  SoundSystem.playFlip();

  const flashcard = document.getElementById('flashcard');
  flashcard.classList.add('flipped');

  document.getElementById('flip-action-panel').classList.add('hidden');
  document.getElementById('rating-action-panel').classList.remove('hidden');

  // Automatické vyslovení anglického slova po otočení (pouze pokud to uživatel v nastavení zapnul)
  if (p.autoTts) {
    const cardItem = p.queue[p.currentIndex];
    if (cardItem.direction === 'cz-en') {
      SoundSystem.speakEnglish(cardItem.word.en);
    }
  }
}

function handleRating(ratingValue) {
  const p = state.currentPractice;
  const cardItem = p.queue[p.currentIndex];
  if (!cardItem) return;

  const word = cardItem.word;
  state.incrementTodayCount(ratingValue);

  if (ratingValue === 1) {
    // 🔴 VŮBEC NEVÍM
    SoundSystem.playBad();
    p.results.bad += 1;
    word.level = Math.max(0, (word.level || 0) - 1);

    // Karta se vrátí do fronty ještě na dnešek (o 3 karty dál nebo na konec)
    const reinsertIndex = Math.min(p.queue.length, p.currentIndex + 4);
    p.queue.splice(reinsertIndex, 0, {
      word: word,
      direction: p.mode === 'random' ? (Math.random() > 0.5 ? 'cz-en' : 'en-cz') : p.mode
    });
  } else if (ratingValue === 2) {
    // 🟡 VZPOMÍNAL/A JSEM
    SoundSystem.playMedium();
    p.results.medium += 1;
    // Úroveň zůstává nebo mírně roste
    if (word.level === 0) word.level = 1;
  } else if (ratingValue === 3) {
    // 🟢 VÍM HNED!
    SoundSystem.playGood();
    p.results.good += 1;
    word.level = Math.min(5, (word.level || 0) + 1);
  }

  // Uložení stavu slova
  state.saveData();

  // Další karta
  p.currentIndex += 1;
  if (p.currentIndex < p.queue.length) {
    renderCurrentCard();
  } else {
    finishPracticeSession();
  }
}

function finishPracticeSession() {
  SoundSystem.playFanfare();
  startConfetti();

  const p = state.currentPractice;
  document.getElementById('summary-good-count').textContent = p.results.good;
  document.getElementById('summary-medium-count').textContent = p.results.medium;
  document.getElementById('summary-bad-count').textContent = p.results.bad;

  let mastery = 0;
  if (p.chapterId) {
    const chap = state.data.chapters.find(c => c.id === p.chapterId);
    mastery = chap ? calculateChapterMastery(chap.words) : 0;
  } else {
    mastery = calculateOverallStats().masteryPercent;
  }

  document.getElementById('summary-progress-fill').style.width = `${mastery}%`;
  document.getElementById('summary-mastery-percent').textContent = `${mastery} %`;

  // Přičtení energie do baterky za dokončenou lekci (10 slovíček = 15 ⚡, 20 slovíček = 30 ⚡, po násobcích 5)
  const answeredCount = (p.results.good || 0) + (p.results.medium || 0);
  const rawEarned = answeredCount > 0
    ? Math.max(5, Math.round((answeredCount * 1.5) / 5) * 5)
    : 0;
  const energyRes = state.addEnergy(rawEarned);

  const earnedEl = document.getElementById('summary-energy-earned');
  const totalEl = document.getElementById('summary-energy-total');
  const fillEl = document.getElementById('summary-energy-fill');
  const noteEl = document.getElementById('summary-energy-note');
  const arenaBtn = document.getElementById('btn-summary-arena');

  if (earnedEl) earnedEl.textContent = `+${energyRes.rawEarned} ⚡`;
  if (totalEl) totalEl.textContent = `${energyRes.total} / ${MAX_ENERGY} ⚡`;
  if (fillEl) fillEl.style.width = `${Math.round((energyRes.total / MAX_ENERGY) * 100)}%`;
  if (noteEl) {
    if (energyRes.isFull) {
      noteEl.textContent = "Baterka je nabitá na 100 %! Čas vyrazit do Herní arény!";
    } else if (energyRes.total >= MINIGAME_COST) {
      noteEl.textContent = `Máš dost energie na minihru (1 souboj stojí ${MINIGAME_COST} ⚡).`;
    } else {
      noteEl.textContent = `Do další minihry chybí už jen ${MINIGAME_COST - energyRes.total} ⚡.`;
    }
  }
  if (arenaBtn) {
    arenaBtn.classList.toggle('hidden', energyRes.total < MINIGAME_COST);
  }

  showView('view-summary');
}

// ==========================================================================
// 7. EDITACE KAPITOLY A PŘIDÁVÁNÍ SLOVÍČEK
// ==========================================================================

function openChapterEditView(chapterId) {
  state.editingChapterId = chapterId;
  const chap = state.data.chapters.find(c => c.id === chapterId);
  if (!chap) return;

  document.getElementById('edit-chapter-name-input').value = chap.title;
  renderWordsInEditor(chap);
  showView('view-chapter-edit');
}

function renderWordsInEditor(chap) {
  document.getElementById('edit-words-count').textContent = chap.words.length;
  const listEl = document.getElementById('words-list-items');
  listEl.innerHTML = "";

  chap.words.forEach(w => {
    const row = document.createElement('div');
    row.className = "word-row";
    row.innerHTML = `
      <div class="word-row-texts">
        <span class="word-row-en">${escapeHtml(w.en)}</span>
        <span class="word-row-cz">${escapeHtml(w.cz)}</span>
      </div>
      <div class="word-row-actions">
        <span class="word-row-mastery" title="Úroveň zvládnutí">${"⭐".repeat(w.level || 0)}</span>
        <button class="btn-icon-audio" data-speak="${escapeHtml(w.en)}" title="Poslechnout výslovnost">🔊</button>
        <button class="btn-icon-danger" data-delete-word="${w.id}" title="Smazat slovíčko">🗑️</button>
      </div>
    `;
    listEl.appendChild(row);
  });

  listEl.querySelectorAll('[data-speak]').forEach(b => {
    b.addEventListener('click', () => {
      SoundSystem.speakEnglish(b.getAttribute('data-speak'));
    });
  });

  listEl.querySelectorAll('[data-delete-word]').forEach(b => {
    b.addEventListener('click', () => {
      const wId = b.getAttribute('data-delete-word');
      chap.words = chap.words.filter(w => w.id !== wId);
      state.saveData();
      renderWordsInEditor(chap);
    });
  });
}

function normalizeAllCaps(text) {
  if (!text || typeof text !== "string") return "";
  const trimmed = text.trim();
  if (!trimmed) return "";

  const upper = trimmed.toLocaleUpperCase('cs-CZ');
  const lower = trimmed.toLocaleLowerCase('cs-CZ');

  // Pokud obsahuje alespoň jedno písmeno:
  // - pokud jsou všechna písmena velká, převedeme zbytek na malá a první na velké
  // - jinak převedeme první písmeno na velké a zbytek ponecháme
  if (upper !== lower) {
    const base = trimmed === upper ? lower : trimmed;
    return base.replace(/\p{L}/u, (ch) => ch.toLocaleUpperCase('cs-CZ'));
  }
  return trimmed;
}

function addNewWordToCurrentChapter() {
  const czInput = document.getElementById('new-word-cz');
  const enInput = document.getElementById('new-word-en');
  const czVal = normalizeAllCaps(czInput.value);
  const enVal = normalizeAllCaps(enInput.value);

  if (!czVal || !enVal) {
    alert("Vyplňte prosím pole pro české i anglické slovo.");
    return;
  }

  const chap = state.data.chapters.find(c => c.id === state.editingChapterId);
  if (!chap) return;

  chap.words.push({
    id: "w_" + Date.now() + "_" + Math.floor(Math.random()*1000),
    cz: czVal,
    en: enVal,
    level: 0
  });

  state.saveData();
  czInput.value = "";
  enInput.value = "";
  czInput.focus();
  renderWordsInEditor(chap);
}

// ==========================================================================
// 8. RYCHLÝ IMPORT TEXTU A FOTKA SEŠITU
// ==========================================================================

function populateChapterSelects() {
  const selects = [
    document.getElementById('photo-target-chapter'),
    document.getElementById('text-import-target-chapter')
  ];
  const sortedChapters = getChaptersNewestFirst();

  selects.forEach(sel => {
    if (!sel) return;
    sel.innerHTML = "";

    sortedChapters.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.icon || "📘"} ${c.title}`;
      sel.appendChild(opt);
    });

    if (sortedChapters.length > 0) {
      sel.value = sortedChapters[0].id;
    }

    renderCustomSelect(sel);
  });
}

function renderCustomSelect(sel) {
  if (!sel || !sel.parentNode) return;
  sel.classList.add('hidden');
  const sortedChapters = getChaptersNewestFirst();

  let wrap = sel.parentNode.querySelector(`.custom-select-wrap[data-for="${sel.id}"]`);
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'custom-select-wrap';
    wrap.setAttribute('data-for', sel.id);
    sel.parentNode.insertBefore(wrap, sel.nextSibling);
  }

  wrap.classList.remove('open');
  wrap.innerHTML = "";

  const selectedChap = sortedChapters.find(c => c.id === sel.value) || sortedChapters[0];
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'custom-select-trigger';
  const labelText = selectedChap ? `${selectedChap.icon || "📘"} ${selectedChap.title}` : "Vyberte kapitolu";
  trigger.innerHTML = `
    <span class="custom-select-label">${escapeHtml(labelText)}</span>
    <span class="custom-select-arrow">▼</span>
  `;

  const menu = document.createElement('div');
  menu.className = 'custom-select-menu hidden';

  sortedChapters.forEach(c => {
    const item = document.createElement('button');
    item.type = 'button';
    const isSelected = c.id === sel.value;
    item.className = `custom-select-option${isSelected ? ' selected' : ''}`;
    const itemLabel = `${c.icon || "📘"} ${c.title}`;
    item.innerHTML = `
      <span>${escapeHtml(itemLabel)}</span>
      <span class="custom-select-check">${isSelected ? '✓' : ''}</span>
    `;
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      sel.value = c.id;
      renderCustomSelect(sel);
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

function parseTextToWordPairs(text) {
  const lines = text.split('\n');
  const rawPairs = [];
  let leftCzHits = 0;
  let rightCzHits = 0;
  let hasBracketPronunciation = false;
  const czDiacriticsRe = /[áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/;

  for (let rawLine of lines) {
    let line = rawLine.trim();
    if (!line) continue;

    let left = "";
    let right = "";

    // 1. Případné závorky s psanou výslovností [...] nebo /.../ zahodíme, aby nešpinily překlad
    const bracketMatch = line.match(/(\[[^\]]+\]|\/[^\/]+\/)/);
    if (bracketMatch) {
      hasBracketPronunciation = true;
      let before = line.substring(0, bracketMatch.index).trim();
      before = before.replace(/[-\s:=—–\t]+$/, '').trim();

      let after = line.substring(bracketMatch.index + bracketMatch[0].length).trim();
      after = after.replace(/^[-\s:=—–\t]+/, '').trim();

      if (before && after) {
        left = before;
        right = after;
      } else if (before && !after) {
        const subParts = before.split(/[-:=—–\t]+/);
        if (subParts.length >= 2) {
          left = subParts[0].trim();
          right = subParts.slice(1).join('-').trim();
        }
      } else if (!before && after) {
        const subParts = after.split(/[-:=—–\t]+/);
        if (subParts.length >= 2) {
          left = subParts[0].trim();
          right = subParts.slice(1).join('-').trim();
        }
      }
    } else {
      // 2. Bez závorek: standardní oddělovače (-, :, =, tabulátor)
      const parts = line.split(/[-:=—–\t]+/);
      if (parts.length === 2) {
        left = parts[0].trim();
        right = parts[1].trim();
      } else if (parts.length >= 3) {
        // Možné 3 sloupce bez závorek (např. daughter - dótr - dcera) -> prostřední sloupec zahodíme
        left = parts[0].trim();
        right = parts.slice(2).join(' ').trim();
      }
    }

    if (left && right) {
      const leftHasCz = czDiacriticsRe.test(left);
      const rightHasCz = czDiacriticsRe.test(right);
      if (leftHasCz && !rightHasCz) leftCzHits += 1;
      if (rightHasCz && !leftHasCz) rightCzHits += 1;
      rawPairs.push({ left, right, leftHasCz, rightHasCz });
    }
  }

  // Určíme orientaci celého seznamu jednotně:
  // - pokud má pravý sloupec víc české diakritiky (nebo jsou závorky s výslovností), je to EN - CZ
  // - jinak (výchozí podle návodu "česky - anglicky") je to CZ - EN
  const isLeftEnglish = rightCzHits > leftCzHits || (hasBracketPronunciation && leftCzHits === 0);

  return rawPairs.map(pair => {
    let en = isLeftEnglish ? pair.left : pair.right;
    let cz = isLeftEnglish ? pair.right : pair.left;

    // Pojistka pro ojedinělý otočený řádek s jasnou českou diakritikou
    if (czDiacriticsRe.test(en) && !czDiacriticsRe.test(cz)) {
      const tmp = en;
      en = cz;
      cz = tmp;
    }

    return {
      en: normalizeAllCaps(en),
      cz: normalizeAllCaps(cz)
    };
  });
}

function importWordsIntoChapter(chapterId, wordPairs) {
  let chap = state.data.chapters.find(c => c.id === chapterId);
  if (!chap) {
    const now = Date.now();
    chap = {
      id: "chap_" + now,
      createdAt: now,
      title: "Lekce 1",
      icon: "📘",
      words: []
    };
    state.data.chapters.push(chap);
  }

  wordPairs.forEach(p => {
    chap.words.push({
      id: "w_" + Date.now() + "_" + Math.floor(Math.random()*10000),
      cz: normalizeAllCaps(p.cz),
      en: normalizeAllCaps(p.en),
      level: 0
    });
  });

  state.saveData();
  return wordPairs.length;
}

// ==========================================================================
// 9. AI OCR ROZPOZNÁNÍ SEŠITU (GEMINI API)
// ==========================================================================

let uploadedBase64Image = null;
let uploadedImageSizeKB = 0;
let imageReadyPromise = null;
let cachedGeminiModels = { apiKey: "", models: [] };
let photoReviewPairs = [];

function renderPhotoReviewList() {
  const section = document.getElementById('photo-review-section');
  const countEl = document.getElementById('photo-review-count');
  const listEl = document.getElementById('photo-review-list');
  if (!section || !countEl || !listEl) return;

  countEl.textContent = photoReviewPairs.length;
  if (photoReviewPairs.length === 0) {
    section.classList.add('hidden');
    listEl.innerHTML = "";
    return;
  }

  section.classList.remove('hidden');
  listEl.innerHTML = "";

  photoReviewPairs.forEach((pair, idx) => {
    const row = document.createElement('div');
    row.className = "photo-review-row";
    row.innerHTML = `
      <input type="text" class="review-input" data-field="en" value="${escapeHtml(pair.en)}" placeholder="Anglicky" autocomplete="off">
      <input type="text" class="review-input" data-field="cz" value="${escapeHtml(pair.cz)}" placeholder="Česky" autocomplete="off">
      <button type="button" class="btn-icon-danger" title="Smazat řádek" aria-label="Smazat řádek">🗑️</button>
    `;

    row.querySelectorAll('.review-input').forEach(inp => {
      inp.addEventListener('input', () => {
        const field = inp.getAttribute('data-field');
        if (photoReviewPairs[idx]) {
          photoReviewPairs[idx][field] = inp.value;
        }
      });
    });

    row.querySelector('.btn-icon-danger').addEventListener('click', () => {
      photoReviewPairs.splice(idx, 1);
      renderPhotoReviewList();
    });

    listEl.appendChild(row);
  });
}

function compressImageDataUrl(dataUrl, maxDim = 1280, quality = 0.80) {
  return new Promise((resolve) => {
    const calcSizeKB = (url) => {
      const base64Part = (url && url.split(',')[1]) || "";
      return Math.max(1, Math.round((base64Part.length * 3) / 4 / 1024));
    };

    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (!width || !height) {
          resolve({ dataUrl, sizeKB: calcSizeKB(dataUrl) });
          return;
        }

        const longest = Math.max(width, height);
        if (longest > maxDim) {
          const scale = maxDim / longest;
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl, sizeKB: calcSizeKB(dataUrl) });
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressedUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({ dataUrl: compressedUrl, sizeKB: calcSizeKB(compressedUrl) });
      } catch (err) {
        console.warn("Komprese obrázku selhala, použije se originál:", err);
        resolve({ dataUrl, sizeKB: calcSizeKB(dataUrl) });
      }
    };
    img.onerror = () => {
      resolve({ dataUrl, sizeKB: calcSizeKB(dataUrl) });
    };
    img.src = dataUrl;
  });
}

function handlePhotoSelect(file) {
  if (!file) return;
  imageReadyPromise = new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const compressed = await compressImageDataUrl(e.target.result, 1280, 0.80);
      uploadedBase64Image = compressed.dataUrl;
      uploadedImageSizeKB = compressed.sizeKB;
      document.getElementById('photo-preview-img').src = uploadedBase64Image;
      document.getElementById('photo-preview-wrap').classList.remove('hidden');
      document.getElementById('photo-prompt-wrap').classList.add('hidden');
      resolve(compressed);
    };
    reader.onerror = () => {
      resolve(null);
    };
    reader.readAsDataURL(file);
  });
}

function cleanMarkdownFences(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .trim()
    .replace(/^```[a-zA-Z0-9_-]*\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function callGeminiModel(apiVersion, modelName, apiKey, payload, timeoutMs = 45000) {
  const url = `https://generativelanguage.googleapis.com/${apiVersion}/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const rawText = await response.text();
    try {
      return JSON.parse(rawText);
    } catch (parseErr) {
      throw new Error(`Neplatná odpověď serveru (${response.status}) od modelu ${modelName}.`);
    }
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error(`Vypršel časový limit (${Math.round(timeoutMs / 1000)} s) při čekání na model ${modelName}.`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function callGeminiModelStream(apiVersion, modelName, apiKey, payload, timeoutMs = 45000, onPartialText = null) {
  const url = `https://generativelanguage.googleapis.com/${apiVersion}/models/${modelName}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
  const controller = new AbortController();
  let timeoutId = null;

  const resetTimeout = () => {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  };

  resetTimeout();

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (!response.ok) {
      const errRaw = await response.text();
      let parsedErr = null;
      try {
        parsedErr = JSON.parse(errRaw);
      } catch (e) {}
      return {
        error: parsedErr?.error || {
          code: response.status,
          message: `HTTP ${response.status} od modelu ${modelName}.`
        }
      };
    }

    if (!response.body || typeof response.body.getReader !== 'function') {
      clearTimeout(timeoutId);
      const res = await callGeminiModel(apiVersion, modelName, apiKey, payload, timeoutMs);
      if (res && res.error) return { error: res.error };
      const text = extractTextFromGeminiResult(res);
      return text
        ? { text }
        : { error: { message: "Model vrátil prázdnou odpověď." } };
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = "";
    let accumulatedText = "";

    const processLine = (rawLine) => {
      const line = rawLine.replace(/\r$/, '');
      if (!line.startsWith('data:')) return null;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === '[DONE]') return null;

      let chunk = null;
      try {
        chunk = JSON.parse(dataStr);
      } catch (e) {
        return null;
      }

      if (chunk && chunk.error) {
        return chunk.error;
      }

      const parts = chunk?.candidates?.[0]?.content?.parts;
      if (Array.isArray(parts)) {
        let added = false;
        for (const p of parts) {
          if (p && typeof p.text === "string" && !p.thought) {
            accumulatedText += p.text;
            added = true;
          }
        }
        if (added && typeof onPartialText === 'function') {
          onPartialText(accumulatedText);
        }
      }
      return null;
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      resetTimeout();
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || "";
      for (const line of lines) {
        const chunkErr = processLine(line);
        if (chunkErr) {
          try { await reader.cancel(); } catch (e) {}
          return { error: chunkErr };
        }
      }
    }

    buffer += decoder.decode();
    if (buffer) {
      for (const line of buffer.split('\n')) {
        const chunkErr = processLine(line);
        if (chunkErr) return { error: chunkErr };
      }
    }

    const finalText = cleanMarkdownFences(accumulatedText);
    if (!finalText) {
      return { error: { message: "Model vrátil prázdnou odpověď." } };
    }
    return { text: finalText };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return {
        error: {
          code: 408,
          isTimeout: true,
          message: `Vypršel časový limit (${Math.round(timeoutMs / 1000)} s) při čekání na model ${modelName}.`
        }
      };
    }
    return {
      error: {
        message: err?.message || `Chyba při komunikaci s modelem ${modelName}.`
      }
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function isInvalidApiKeyError(error) {
  if (!error) return false;
  const serialized = `${error.message || ""} ${JSON.stringify(error.details || "")}`;
  return serialized.includes("API key not valid") || serialized.includes("API_KEY_INVALID");
}

function isThinkingConfigError(error) {
  if (!error || !error.message) return false;
  return /(thinking|thinkingLevel|thinkingBudget|thinkingConfig)/i.test(error.message);
}

function sortAndFilterGeminiModels(rawModels, apiVersion) {
  const excludedKeywords = ['embedding', 'tts', 'image', 'imagen', 'veo', 'audio', 'live', 'aqa', 'robotics', 'computer-use', 'thinking'];

  return (rawModels || [])
    .filter(m => {
      const nameLower = (m.name || "").toLowerCase();
      const supportsContent = Array.isArray(m.supportedGenerationMethods)
        && m.supportedGenerationMethods.includes('generateContent');
      const isGemini = nameLower.includes('gemini');
      const isExcluded = excludedKeywords.some(kw => nameLower.includes(kw));
      return supportsContent && isGemini && !isExcluded;
    })
    .map(m => {
      const cleanName = m.name.replace(/^models\//, '');
      const verMatch = cleanName.match(/gemini-(\d+(?:\.\d+)?)/i);
      const numericVersion = verMatch ? parseFloat(verMatch[1]) : 0;
      const isFlashLite = /flash-lite/i.test(cleanName);
      const isFlash = /flash/i.test(cleanName);
      const isStable = !/(preview|exp)/i.test(cleanName);

      let tier = 3;
      if (numericVersion >= 3) {
        if (isFlashLite) tier = 0;
        else if (isFlash) tier = 1;
        else tier = 2;
      }

      return {
        version: apiVersion,
        name: cleanName,
        tier,
        numericVersion,
        isStable
      };
    })
    .sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (b.numericVersion !== a.numericVersion) return b.numericVersion - a.numericVersion;
      if (b.isStable !== a.isStable) return (b.isStable ? 1 : 0) - (a.isStable ? 1 : 0);
      return a.name.length - b.name.length;
    })
    .map(({ version, name }) => ({ version, name }));
}

// Zjištění a seřazení dostupných Gemini modelů pro OCR (od nejrychlejších moderních)
async function discoverGeminiModels(apiKey) {
  if (cachedGeminiModels.apiKey === apiKey && cachedGeminiModels.models.length > 0) {
    return cachedGeminiModels.models;
  }

  const versions = ['v1beta', 'v1'];

  for (const ver of versions) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/${ver}/models?key=${encodeURIComponent(apiKey)}`, {
        headers: { "x-goog-api-key": apiKey }
      });
      if (!res.ok) continue;

      const data = await res.json();
      if (!data || !Array.isArray(data.models)) continue;

      const sorted = sortAndFilterGeminiModels(data.models, ver);
      if (sorted.length > 0) {
        cachedGeminiModels = { apiKey, models: sorted };
        console.log("Dostupné Gemini modely pro OCR:", sorted.map(m => `${m.version}/${m.name}`));
        return sorted;
      }
    } catch (e) {
      console.warn(`Zjištění modelů pro ${ver} selhalo:`, e);
    }
  }

  return [];
}

function extractTextFromGeminiResult(result) {
  const parts = result?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts) || parts.length === 0) return "";

  const textParts = parts
    .filter(p => p && typeof p.text === "string" && !p.thought)
    .map(p => p.text);

  const rawText = textParts.length > 0
    ? textParts.join("\n")
    : (typeof parts[0]?.text === "string" ? parts[0].text : "");

  return cleanMarkdownFences(rawText);
}

function buildPayloadForModel(contents, modelName, includeThinking = true) {
  if (!includeThinking) {
    return {
      contents,
      generationConfig: { temperature: 0.1 }
    };
  }

  const nameLower = (modelName || "").toLowerCase();
  const supportsMinimal = !nameLower.includes("3.8-flash")
    && (nameLower.includes("lite") || nameLower.includes("3.6-flash") || nameLower.includes("3-flash"));

  return {
    contents,
    generationConfig: {
      temperature: 0.1,
      thinkingConfig: {
        thinkingLevel: supportsMinimal ? "MINIMAL" : "LOW"
      }
    }
  };
}

async function runGeminiVisionOcr() {
  const apiKey = document.getElementById('gemini-api-key').value.trim() || state.data.geminiApiKey || DEFAULT_GEMINI_KEY;
  const statusEl = document.getElementById('ai-scan-status');
  const scanBtn = document.getElementById('btn-run-ai-scan');

  if (imageReadyPromise) {
    await imageReadyPromise;
  }

  if (!uploadedBase64Image) {
    alert("Nejprve prosím vyfoťte nebo nahrajte fotku sešitu.");
    return;
  }

  if (!apiKey) {
    statusEl.className = "scan-status-msg error";
    statusEl.innerHTML = "💡 <strong>Zadejte Gemini API klíč:</strong> Získáte jej zdarma na <a href='https://aistudio.google.com/app/apikey' target='_blank'>aistudio.google.com</a>.";
    statusEl.classList.remove('hidden');
    return;
  }

  // Uložení API klíče
  state.data.geminiApiKey = apiKey;
  state.saveData();

  photoReviewPairs = [];
  renderPhotoReviewList();

  statusEl.className = "scan-status-msg loading";
  const initialSizeLabel = uploadedImageSizeKB > 0 ? `${uploadedImageSizeKB} KB` : 'připraveno';
  statusEl.textContent = `⏳ Hledám nejrychlejší Gemini model (${initialSizeLabel})...`;
  statusEl.classList.remove('hidden');
  if (scanBtn) scanBtn.disabled = true;

  let elapsedSeconds = 0;
  let currentModelLabel = "Gemini AI";
  let timerInterval = null;

  const updateProgressMessage = () => {
    const sizeLabel = uploadedImageSizeKB > 0 ? `${uploadedImageSizeKB} KB` : 'připraveno';
    statusEl.textContent = `⏳ Analyzuji fotku (${sizeLabel}) pomocí ${currentModelLabel}... (${elapsedSeconds} s)`;
  };

  try {
    const base64Data = uploadedBase64Image.split(',')[1];
    const mimeType = uploadedBase64Image.split(';')[0].split(':')[1] || 'image/jpeg';

    const contents = [{
      parts: [
        { text: "Z této fotky sešitu přepiš všechna slovíčka (anglicky a česky). Pokud je v sešitu zapsaná i psaná výslovnost v závorkách nebo ve středním sloupci, ÚPLNĚ JI IGNORUJ a vůbec ji nevypisuj. Vrať POUZE čistý seznam dvojic ve tvaru:\nAnglickéSlovo - ČeskýPřeklad\n(Například: daughter - dcera). Každé slovíčko na nový řádek. Bez úvodních či závěrečných komentářů." },
        { inline_data: { mime_type: mimeType, data: base64Data } }
      ]
    }];

    const discovered = await discoverGeminiModels(apiKey);
    const initialCandidates = discovered.length > 0
      ? discovered
      : [
          { version: 'v1beta', name: 'gemini-3.5-flash-lite' },
          { version: 'v1beta', name: 'gemini-3.1-flash-lite' },
          { version: 'v1beta', name: 'gemini-3-flash-preview' },
          { version: 'v1beta', name: 'gemini-3.8-flash' }
        ];

    const queue = [...initialCandidates];
    const tried = new Set();
    let attempts = 0;
    let finalText = "";
    let usedModelName = "";
    let lastError = null;

    timerInterval = setInterval(() => {
      elapsedSeconds += 1;
      updateProgressMessage();
    }, 1000);

    const onPartial = (partial) => {
      const parsed = parseTextToWordPairs(cleanMarkdownFences(partial));
      if (parsed.length > photoReviewPairs.length) {
        photoReviewPairs = parsed;
        renderPhotoReviewList();
      }
    };

    while (queue.length > 0 && attempts < 5) {
      const candidate = queue.shift();
      const key = `${candidate.version}/${candidate.name}`;
      if (tried.has(key)) continue;

      tried.add(key);
      attempts += 1;
      currentModelLabel = candidate.name;
      updateProgressMessage();

      const timeoutMs = /lite/i.test(candidate.name) ? 30000 : 90000;
      console.log("Zkouším Gemini model:", key, `(limit ${Math.round(timeoutMs / 1000)} s)`);

      let res = await callGeminiModelStream(
        candidate.version,
        candidate.name,
        apiKey,
        buildPayloadForModel(contents, candidate.name, true),
        timeoutMs,
        onPartial
      );

      if (res && res.error && isThinkingConfigError(res.error)) {
        console.log("Model nepodporuje thinkingConfig, zkouším bez něj:", key);
        res = await callGeminiModelStream(
          candidate.version,
          candidate.name,
          apiKey,
          buildPayloadForModel(contents, candidate.name, false),
          timeoutMs,
          onPartial
        );
      }

      if (res && res.text) {
        finalText = res.text;
        usedModelName = candidate.name;
        break;
      }

      if (res && res.error) {
        lastError = res.error;
        console.warn(`Model ${key} selhal:`, res.error.message || res.error);
        if (isInvalidApiKeyError(res.error)) break;

        const recMatch = (res.error.message || "").match(/use\s+models\/([a-zA-Z0-9._-]+)/i);
        if (recMatch && recMatch[1]) {
          const recKey = `v1beta/${recMatch[1]}`;
          if (!tried.has(recKey)) {
            queue.unshift({ version: 'v1beta', name: recMatch[1] });
          }
        }
      }
    }

    if (finalText) {
      photoReviewPairs = parseTextToWordPairs(finalText);
      renderPhotoReviewList();
      if (photoReviewPairs.length > 0) {
        statusEl.className = "scan-status-msg success";
        statusEl.textContent = `✅ Rozpoznáno ${photoReviewPairs.length} slovíček pomocí ${usedModelName}! Kliknutím na slovo je můžete upravit.`;
      } else {
        throw new Error("AI nevrátila žádné platné dvojice slovíček.");
      }
    } else {
      throw new Error(lastError?.message || "Nepodařilo se rozpoznat text.");
    }
  } catch (err) {
    statusEl.className = "scan-status-msg error";
    statusEl.textContent = `Chyba při komunikaci s AI: ${err.message}`;
  } finally {
    if (timerInterval) clearInterval(timerInterval);
    if (scanBtn) scanBtn.disabled = false;
  }
}

// ==========================================================================
// 10. ZÁLOHOVÁNÍ A GOOGLE SHEETS
// ==========================================================================

function buildExportBackupPayload() {
  return {
    chapters: Array.isArray(state.data.chapters) ? state.data.chapters : []
  };
}

function exportBackupJson() {
  const payload = buildExportBackupPayload();
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(payload, null, 2));
  const downloadAnchor = document.createElement('a');
  const dateStr = state.getTodayDateString();
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `anglicke-karticky-zaloha-${dateStr}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function importBackupJson(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (imported && Array.isArray(imported.chapters)) {
        imported.chapters.forEach(chap => {
          if (Array.isArray(chap.words)) {
            chap.words.forEach(w => {
              w.cz = normalizeAllCaps(w.cz);
              w.en = normalizeAllCaps(w.en);
            });
          } else {
            chap.words = [];
          }
        });
        state.data.chapters = imported.chapters;
        state.saveData();
        alert("Záloha kapitol a slovíček byla úspěšně obnovena!");
        renderDashboard();
        closeAllModals();
      } else {
        alert("Neplatný formát souboru zálohy.");
      }
    } catch (err) {
      alert("Chyba při čtení souboru: " + err.message);
    }
  };
  reader.readAsText(file);
}

function buildGoogleAppsScriptCode(pin) {
  const safePinLiteral = JSON.stringify(pin || "");
  return `/** @OnlyCurrentDoc */
// Bezpečnostní heslo (PIN) – skript má přístup POUZE k této jediné tabulce
var SECRET_PIN = ${safePinLiteral};

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    if (SECRET_PIN && String(payload.pin || "") !== SECRET_PIN) {
      return jsonResponse({ status: "error", message: "Nesprávné bezpečnostní heslo (PIN)." });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("Slovicka") || ss.insertSheet("Slovicka");
    var action = payload.action || "save";

    if (action === "load") {
      var values = sheet.getDataRange().getValues();
      if (!values || values.length < 2) {
        return jsonResponse({ status: "error", message: "V tabulce zatím nejsou uložená žádná slovíčka." });
      }

      var chaptersMap = {};
      var chaptersList = [];

      for (var i = 1; i < values.length; i++) {
        var row = values[i];
        var chapTitle = String(row[0] || "").trim();
        if (!chapTitle) continue;

        var chapIcon = String(row[1] || "📘").trim() || "📘";
        var wordEn = String(row[2] || "").trim();
        var wordCz = String(row[3] || "").trim();
        var wordLevel = parseInt(row[4], 10);
        if (isNaN(wordLevel) || wordLevel < 0) wordLevel = 0;
        if (wordLevel > 5) wordLevel = 5;

        var chapId = String(row[5] || "").trim();
        var chapCreated = parseInt(row[6], 10);
        var mapKey = chapId || ("title_" + chapTitle);

        if (!chaptersMap[mapKey]) {
          var newChap = {
            id: chapId || ("chap_" + (Date.now() + i)),
            title: chapTitle,
            icon: chapIcon,
            words: []
          };
          if (!isNaN(chapCreated) && chapCreated > 0) {
            newChap.createdAt = chapCreated;
          }
          chaptersMap[mapKey] = newChap;
          chaptersList.push(newChap);
        }

        if (wordEn && wordCz) {
          chaptersMap[mapKey].words.push({
            id: "w_" + Date.now() + "_" + i,
            en: wordEn,
            cz: wordCz,
            level: wordLevel
          });
        }
      }

      return jsonResponse({ status: "ok", chapters: chaptersList });
    }

    // Výchozí akce: "save" (záloha do tabulky)
    var data = payload.data || payload;
    var chapters = (data && data.chapters) || [];
    var rows = [["Kapitola", "Ikona", "Anglicky", "Cesky", "Uroven (0-5)", "ID kapitoly", "Vytvoreno"]];
    var wordsCount = 0;

    chapters.forEach(function(chap) {
      var words = chap.words || [];
      if (words.length === 0) {
        rows.push([chap.title || "", chap.icon || "📘", "", "", "", chap.id || "", chap.createdAt || ""]);
      } else {
        words.forEach(function(w) {
          rows.push([chap.title || "", chap.icon || "📘", w.en || "", w.cz || "", w.level || 0, chap.id || "", chap.createdAt || ""]);
          wordsCount++;
        });
      }
    });

    sheet.clear();
    sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    sheet.getRange(1, 1, 1, rows[0].length).setFontWeight("bold");

    return jsonResponse({ status: "ok", chaptersCount: chapters.length, wordsCount: wordsCount });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() });
  }
}

function doGet() {
  return jsonResponse({
    status: "ok",
    info: "Synchronizace Anglicke karticky je aktivni a chranena heslem (PINem)."
  });
}`;
}

function setSheetsStatus(type, message) {
  const el = document.getElementById('sheets-sync-status');
  if (!el) return;
  el.className = `scan-status-msg ${type}`;
  el.textContent = message;
  el.classList.remove('hidden');
}

function readAndSaveSheetsCredentials() {
  const urlInput = document.getElementById('google-sheets-url');
  const pinInput = document.getElementById('google-sheets-pin');
  const url = (urlInput ? urlInput.value.trim() : "") || state.data.googleSheetsUrl || "";
  const pin = (pinInput ? pinInput.value.trim() : "") || state.data.googleSheetsPin || "";

  state.data.googleSheetsUrl = url;
  state.data.googleSheetsPin = pin;
  state.saveData();
  return { url, pin };
}

async function syncWithGoogleSheets() {
  const { url, pin } = readAndSaveSheetsCredentials();
  if (!url) {
    setSheetsStatus("error", "⚠️ Zadejte prosím URL adresu vašeho Google Apps Scriptu.");
    return;
  }

  setSheetsStatus("loading", "⏳ Odesílám zálohu do vaší Google Tabulky...");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "save",
        pin: pin,
        data: { chapters: state.data.chapters }
      })
    });

    const result = await res.json();
    if (result && result.status === "ok") {
      setSheetsStatus(
        "success",
        `✅ Záloha uložena do Google Tabulky (${result.chaptersCount ?? state.data.chapters.length} kapitol, ${result.wordsCount ?? 0} slovíček).`
      );
    } else {
      throw new Error(result?.message || "Skript vrátil chybu při ukládání.");
    }
  } catch (err) {
    setSheetsStatus("error", `❌ Chyba při zálohování: ${err.message}`);
  }
}

async function restoreFromGoogleSheets() {
  const { url, pin } = readAndSaveSheetsCredentials();
  if (!url) {
    setSheetsStatus("error", "⚠️ Zadejte prosím URL adresu vašeho Google Apps Scriptu.");
    return;
  }

  if (!confirm("Chcete načíst slovíčka z Google Tabulky do telefonu? Současný seznam kapitol v aplikaci bude nahrazen daty z tabulky.")) {
    return;
  }

  setSheetsStatus("loading", "⏳ Načítám kapitoly a slovíčka z Google Tabulky...");

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "load",
        pin: pin
      })
    });

    const result = await res.json();
    if (result && result.status === "ok" && Array.isArray(result.chapters)) {
      let totalWords = 0;
      result.chapters.forEach(chap => {
        if (Array.isArray(chap.words)) {
          chap.words.forEach(w => {
            w.en = normalizeAllCaps(w.en);
            w.cz = normalizeAllCaps(w.cz);
            totalWords++;
          });
        } else {
          chap.words = [];
        }
      });

      state.data.chapters = result.chapters;
      state.saveData();
      renderDashboard();
      setSheetsStatus(
        "success",
        `✅ Úspěšně načteno z Google Tabulky (${result.chapters.length} kapitol, ${totalWords} slovíček).`
      );
    } else {
      throw new Error(result?.message || "Nepodařilo se načíst data z tabulky.");
    }
  } catch (err) {
    setSheetsStatus("error", `❌ Chyba při načítání: ${err.message}`);
  }
}

// ==========================================================================
// 11. POMOCNÉ FUNKCE A CONFETTI
// ==========================================================================

function escapeHtml(text) {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function closeAllModals() {
  document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
}

function startConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#3B82F6'];

  for (let i = 0; i < 70; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.7) * 16,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 10
    });
  }

  let animationFrame;
  function updateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35; // gravitace
      p.rotation += p.vRot;
      p.alpha -= 0.012;

      if (p.alpha > 0) {
        active = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }
    });

    if (active) {
      animationFrame = requestAnimationFrame(updateConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationFrame);
    }
  }

  updateConfetti();
}

// ==========================================================================
// 12. PŘIPOJENÍ EVENT LISTENERŮ PO NAČTENÍ STRÁNKY
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  renderDashboard();

  // Header tlačítka
  document.getElementById('btn-home').addEventListener('click', () => showView('view-dashboard'));
  document.getElementById('btn-practice-all').addEventListener('click', () => openSetupView(null));

  // Statistika procvičování pod ikonou terče 🎯
  document.getElementById('btn-open-stats').addEventListener('click', () => {
    renderStatsModal();
    document.getElementById('modal-stats').classList.remove('hidden');
  });

  // Nastavení & Zálohování modal
  document.getElementById('btn-open-settings').addEventListener('click', () => {
    document.getElementById('google-sheets-url').value = state.data.googleSheetsUrl || "";
    document.getElementById('google-sheets-pin').value = state.data.googleSheetsPin || "";
    const sheetsStatus = document.getElementById('sheets-sync-status');
    if (sheetsStatus) sheetsStatus.classList.add('hidden');
    document.getElementById('modal-settings').classList.remove('hidden');
  });

  // Modal zavírání křížkem
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-close-modal');
      document.getElementById(modalId).classList.add('hidden');
    });
  });

  // Setup obrazovka
  document.getElementById('btn-setup-back').addEventListener('click', () => showView('view-dashboard'));

  // Výběr směru překladu
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentPractice.mode = btn.getAttribute('data-mode');
    });
  });

  // Výběr počtu kartiček
  document.querySelectorAll('#setup-count-chips .chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#setup-count-chips .chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentPractice.maxCount = btn.getAttribute('data-count');
    });
  });

  // Přepínač TTS
  document.getElementById('toggle-auto-tts').addEventListener('change', (e) => {
    state.currentPractice.autoTts = e.target.checked;
  });

  // Tlačítko Začít zkoušení
  document.getElementById('btn-start-practice').addEventListener('click', startPracticeSession);

  // Kartička: Otáčení
  const flashcard = document.getElementById('flashcard');
  flashcard.addEventListener('click', flipCurrentCard);
  document.getElementById('btn-flip-card').addEventListener('click', flipCurrentCard);

  // Přehrání výslovnosti na kartičce (z přední i zadní strany)
  const handleAudioClick = (e) => {
    e.stopPropagation();
    const item = state.currentPractice.queue[state.currentPractice.currentIndex];
    if (item && item.word && item.word.en) {
      SoundSystem.speakEnglish(item.word.en);
    }
  };

  const btnFrontAudio = document.getElementById('btn-front-audio');
  if (btnFrontAudio) btnFrontAudio.addEventListener('click', handleAudioClick);

  const btnBackAudio = document.getElementById('btn-back-audio');
  if (btnBackAudio) btnBackAudio.addEventListener('click', handleAudioClick);

  // Hodnotící tlačítka (1, 2, 3)
  document.querySelectorAll('.rating-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const rating = parseInt(btn.getAttribute('data-rating'), 10);
      handleRating(rating);
    });
  });

  // Ukončení zkoušení
  document.getElementById('btn-exit-practice').addEventListener('click', () => {
    if (confirm("Chcete opravdu ukončit aktuální lekci?")) {
      showView('view-dashboard');
    }
  });

  // Obrazovka výsledků
  document.getElementById('btn-summary-repeat').addEventListener('click', startPracticeSession);
  document.getElementById('btn-summary-finish').addEventListener('click', () => showView('view-dashboard'));

  // Editor kapitoly
  document.getElementById('btn-chapter-edit-back').addEventListener('click', () => showView('view-dashboard'));
  document.getElementById('edit-chapter-name-input').addEventListener('change', (e) => {
    const chap = state.data.chapters.find(c => c.id === state.editingChapterId);
    if (chap && e.target.value.trim()) {
      chap.title = e.target.value.trim();
      state.saveData();
    }
  });

  document.getElementById('btn-delete-chapter').addEventListener('click', () => {
    if (confirm("Opravdu chcete smazat celou tuto kapitolu včetně všech jejích slovíček?")) {
      state.data.chapters = state.data.chapters.filter(c => c.id !== state.editingChapterId);
      state.saveData();
      showView('view-dashboard');
    }
  });

  document.getElementById('btn-add-word-submit').addEventListener('click', addNewWordToCurrentChapter);
  document.getElementById('new-word-en').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addNewWordToCurrentChapter();
  });

  // Modály pro přidání a import
  const customEmojiInput = document.getElementById('custom-emoji-input');

  document.getElementById('btn-add-chapter-modal').addEventListener('click', () => {
    document.getElementById('new-chapter-name-input').value = "";
    if (customEmojiInput) customEmojiInput.value = "";
    state.selectedEmoji = "📘";
    document.querySelectorAll('.emoji-opt').forEach((o, idx) => {
      o.classList.toggle('active', idx === 0);
    });
    document.getElementById('modal-new-chapter').classList.remove('hidden');
  });

  // Emoji výběr pro novou kapitolu
  document.querySelectorAll('.emoji-opt').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.emoji-opt').forEach(o => o.classList.remove('active'));
      b.classList.add('active');
      state.selectedEmoji = b.getAttribute('data-emoji');
      if (customEmojiInput) customEmojiInput.value = "";
    });
  });

  if (customEmojiInput) {
    customEmojiInput.addEventListener('input', () => {
      const val = customEmojiInput.value.trim();
      if (val) {
        document.querySelectorAll('.emoji-opt').forEach(o => o.classList.remove('active'));
        state.selectedEmoji = val;
      }
    });
  }

  document.getElementById('btn-confirm-new-chapter').addEventListener('click', () => {
    const name = document.getElementById('new-chapter-name-input').value.trim();
    if (!name) {
      alert("Zadejte prosím název kapitoly.");
      return;
    }
    const customEmojiVal = customEmojiInput ? customEmojiInput.value.trim() : "";
    const chosenIcon = customEmojiVal || state.selectedEmoji || "📘";
    const now = Date.now();
    const newChap = {
      id: "chap_" + now,
      createdAt: now,
      title: name,
      icon: chosenIcon,
      words: []
    };
    state.data.chapters.push(newChap);
    state.saveData();
    closeAllModals();
    renderDashboard();
    openChapterEditView(newChap.id);
  });

  // Rychlý import textu
  document.getElementById('btn-open-text-import-modal').addEventListener('click', () => {
    populateChapterSelects();
    document.getElementById('text-import-textarea').value = "";
    document.getElementById('modal-text-import').classList.remove('hidden');
  });

  document.getElementById('btn-confirm-text-import').addEventListener('click', () => {
    const targetChapId = document.getElementById('text-import-target-chapter').value;
    const text = document.getElementById('text-import-textarea').value;
    const pairs = parseTextToWordPairs(text);

    if (pairs.length === 0) {
      alert("Nebyly nalezeny žádné dvojice slovíček. Vložte prosím data ve formátu: pes - dog");
      return;
    }

    const added = importWordsIntoChapter(targetChapId, pairs);
    alert(`Úspěšně importováno ${added} slovíček!`);
    closeAllModals();
    renderDashboard();
  });

  // Vyfotit sešit & AI Scan
  const photoDropZone = document.getElementById('photo-drop-zone');
  const photoFileInput = document.getElementById('photo-file-input');

  document.getElementById('btn-open-photo-modal').addEventListener('click', () => {
    populateChapterSelects();
    uploadedBase64Image = null;
    uploadedImageSizeKB = 0;
    imageReadyPromise = null;
    photoReviewPairs = [];
    photoFileInput.value = "";
    renderPhotoReviewList();
    document.getElementById('photo-preview-wrap').classList.add('hidden');
    document.getElementById('photo-prompt-wrap').classList.remove('hidden');
    document.getElementById('gemini-api-key').value = state.data.geminiApiKey || DEFAULT_GEMINI_KEY;
    document.getElementById('ai-scan-status').classList.add('hidden');
    document.getElementById('modal-photo').classList.remove('hidden');
  });

  photoDropZone.addEventListener('click', () => photoFileInput.click());
  document.getElementById('btn-change-photo').addEventListener('click', (e) => {
    e.stopPropagation();
    photoFileInput.click();
  });

  photoFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      handlePhotoSelect(e.target.files[0]);
    }
  });

  document.getElementById('gemini-api-key').addEventListener('change', (e) => {
    state.data.geminiApiKey = e.target.value.trim();
    state.saveData();
  });

  document.getElementById('btn-run-ai-scan').addEventListener('click', runGeminiVisionOcr);

  document.getElementById('btn-add-review-row').addEventListener('click', () => {
    photoReviewPairs.push({ en: "", cz: "" });
    renderPhotoReviewList();
    const enInputs = document.querySelectorAll('#photo-review-list .review-input[data-field="en"]');
    if (enInputs.length > 0) {
      enInputs[enInputs.length - 1].focus();
    }
  });

  document.getElementById('btn-confirm-photo-import').addEventListener('click', () => {
    const targetChapId = document.getElementById('photo-target-chapter').value;
    const validPairs = photoReviewPairs
      .map(p => ({ en: (p.en || "").trim(), cz: (p.cz || "").trim() }))
      .filter(p => p.en && p.cz);

    if (validPairs.length === 0) {
      alert("Seznam neobsahuje žádná kompletní slovíčka k uložení.");
      return;
    }

    const added = importWordsIntoChapter(targetChapId, validPairs);
    alert(`Úspěšně uloženo ${added} slovíček do kapitoly!`);
    closeAllModals();
    renderDashboard();
  });

  // Zálohování a export
  document.getElementById('btn-export-backup').addEventListener('click', exportBackupJson);
  
  const backupFileInput = document.getElementById('backup-file-input');
  document.getElementById('btn-import-backup-trigger').addEventListener('click', () => backupFileInput.click());
  backupFileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      importBackupJson(e.target.files[0]);
    }
  });

  // Google Sheets
  document.getElementById('btn-sync-sheets').addEventListener('click', syncWithGoogleSheets);
  document.getElementById('btn-restore-sheets').addEventListener('click', restoreFromGoogleSheets);
  document.getElementById('btn-show-sheets-guide').addEventListener('click', () => {
    document.getElementById('sheets-guide-box').classList.toggle('hidden');
  });

  document.getElementById('btn-copy-sheets-script').addEventListener('click', () => {
    const { pin } = readAndSaveSheetsCredentials();
    if (!pin) {
      alert("Tip: Vyplňte si nejprve v bodě 1 své Bezpečnostní heslo (PIN) a poté klikněte na Zkopírovat kód skriptu – heslo se do skriptu rovnou automaticky vloží.");
      document.getElementById('google-sheets-pin').focus();
      return;
    }
    const scriptCode = buildGoogleAppsScriptCode(pin);
    navigator.clipboard.writeText(scriptCode).then(() => {
      setSheetsStatus("success", "✅ Kód skriptu (včetně vašeho hesla a zámku @OnlyCurrentDoc) byl zkopírován do schránky!");
    });
  });

  // Reset demo
  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    if (confirm("Opravdu chcete obnovit původní ukázková slovíčka? Vaše vlastní úpravy budou přepsány.")) {
      localStorage.removeItem(state.storageKey);
      state.data = state.loadData();
      renderDashboard();
      closeAllModals();
    }
  });

  // Zavření otevřeného výběru kapitoly po kliknutí mimo něj
  document.addEventListener('click', () => {
    document.querySelectorAll('.custom-select-wrap.open').forEach(openWrap => {
      openWrap.classList.remove('open');
      const openMenu = openWrap.querySelector('.custom-select-menu');
      if (openMenu) openMenu.classList.add('hidden');
    });
  });

  // Klávesové zkratky (pro počítač)
  document.addEventListener('keydown', (e) => {
    if (state.activeView === 'view-practice') {
      if (e.code === 'Space') {
        e.preventDefault();
        flipCurrentCard();
      } else if (state.currentPractice.isFlipped) {
        if (e.key === '1') handleRating(1);
        if (e.key === '2') handleRating(2);
        if (e.key === '3') handleRating(3);
      }
      if (e.key.toLowerCase() === 'r') {
        const item = state.currentPractice.queue[state.currentPractice.currentIndex];
        if (item) SoundSystem.speakEnglish(item.word.en);
      }
    }
  });

  // Registrace Service Workeru pro offline režim (pouze na HTTPS nebo localhostu)
  const isSecureContextForSw = window.location.protocol === 'https:'
    || window.location.hostname === 'localhost'
    || window.location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && isSecureContextForSw) {
    navigator.serviceWorker.register('sw.js').catch(err => {
      console.log('SW registration note:', err);
    });
  }
});
