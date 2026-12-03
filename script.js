/**
 * FRUIT SLICER — Premium Arcade Game Engine (Week 5 Frontend Architecture)
 * Implementation of UI Principles: Visual Hierarchy, Consistency, Color Theory,
 * Typography, Spacing, Button States, Theming, Accessibility, and Settings.
 */

'use strict';

/* ==========================================================================
   1. SOUND SYSTEM (Procedural Web Audio API Engine with SFX/BGM Separation)
   ========================================================================== */
class SoundSystem {
  constructor() {
    this.ctx = null;
    this.isMasterMuted = false;
    this.isSfxMuted = false;
    this.isBgmMuted = false;

    this.bgmGain = null;
    this.sfxGain = null;
    this.masterGain = null;
    this.bgmInterval = null;
    this.bgmStep = 0;
    this.isBgmPlaying = false;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMasterMuted ? 0 : 1, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.isSfxMuted ? 0 : 0.7, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.isBgmMuted ? 0 : 0.2, this.ctx.currentTime);
      this.bgmGain.connect(this.masterGain);
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  ensureContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMasterMuted(muted) {
    this.isMasterMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(muted ? 0 : 1, this.ctx.currentTime);
    }
  }

  setSfxMuted(muted) {
    this.isSfxMuted = muted;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.sfxGain.gain.setValueAtTime(muted ? 0 : 0.7, this.ctx.currentTime);
    }
  }

  setBgmMuted(muted) {
    this.isBgmMuted = muted;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.bgmGain.gain.setValueAtTime(muted ? 0 : 0.2, this.ctx.currentTime);
    }
    if (muted) {
      this.stopBGM();
    }
  }

  // Fruit Slicing Sound (Resonant bandpass swoosh + FM juicy pop)
  playSlice() {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;

      // 1. Blade Swoosh
      const bufferSize = this.ctx.sampleRate * 0.14;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 4.0;
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.12);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.42, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.sfxGain);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.13);

      // 2. Fruit squelch pop
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'triangle';
      
      const startFreq = 520 + Math.random() * 120;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(105, now + 0.13);

      oscGain.gain.setValueAtTime(0.35, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc.connect(oscGain);
      oscGain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.14);
    } catch (e) {}
  }

  // Golden Fruit Slicing Sound (Celestial bell chime)
  playGoldenSlice() {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const notes = [1046.50, 1318.51, 1567.98, 2093.00]; // C6, E6, G6, C7
      const now = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);

        gain.gain.setValueAtTime(0.001, now + idx * 0.05);
        gain.gain.linearRampToValueAtTime(0.3, now + idx * 0.05 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.5);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.55);
      });
    } catch (e) {}
  }

  // Bomb Explosion Sound
  playBombExplosion() {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;

      // Sub-bass thump
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(180, now);
      sub.frequency.exponentialRampToValueAtTime(25, now + 0.55);

      subGain.gain.setValueAtTime(0.9, now);
      subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

      sub.connect(subGain);
      subGain.connect(this.sfxGain);
      sub.start(now);
      sub.stop(now + 0.65);

      // Distorted explosion burst
      const bufferSize = this.ctx.sampleRate * 0.7;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.22));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, now);
      filter.frequency.exponentialRampToValueAtTime(70, now + 0.65);

      const blastGain = this.ctx.createGain();
      blastGain.gain.setValueAtTime(0.85, now);
      blastGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

      noise.connect(filter);
      filter.connect(blastGain);
      blastGain.connect(this.sfxGain);

      noise.start(now);
      noise.stop(now + 0.75);
    } catch (e) {}
  }

  // Combo Musical Fanfare
  playCombo(comboCount) {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const baseFreqs = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
      const count = Math.min(Math.max(comboCount, 2), 6);
      const now = this.ctx.currentTime;

      for (let i = 0; i < count; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreqs[i % baseFreqs.length], now + i * 0.065);

        gain.gain.setValueAtTime(0.001, now + i * 0.065);
        gain.gain.linearRampToValueAtTime(0.3, now + i * 0.065 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.38);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.4);
      }
    } catch (e) {}
  }

  // Achievement Unlocked Fanfare
  playAchievement() {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const notes = [659.25, 783.99, 987.77, 1318.51]; // E5, G5, B5, E6
      const now = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0.25, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.42);
      });
    } catch (e) {}
  }

  // UI Click Pop
  playClick() {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.06);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.07);
    } catch (e) {}
  }

  // Timer Tick Alert
  playTimerTick() {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, now);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {}
  }

  // Game Over Sound
  playGameOver() {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const notes = [440, 370, 311.13, 220];
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.18);

        gain.gain.setValueAtTime(0.2, now + idx * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.18 + 0.35);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + idx * 0.18);
        osc.stop(now + idx * 0.18 + 0.38);
      });
    } catch (e) {}
  }

  // High Score Fanfare
  playHighScore() {
    if (this.isMasterMuted || this.isSfxMuted || !this.ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        gain.gain.setValueAtTime(0.25, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.45);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.5);
      });
    } catch (e) {}
  }

  // Upbeat Tropical Arcade BGM
  startBGM() {
    if (this.isBgmPlaying || this.isMasterMuted || this.isBgmMuted) return;
    this.ensureContext();
    this.isBgmPlaying = true;

    const melody = [
      349.23, 392.00, 440.00, 523.25, 440.00, 392.00, 349.23, 0,
      440.00, 523.25, 587.33, 698.46, 587.33, 523.25, 440.00, 0,
      349.23, 440.00, 523.25, 440.00, 392.00, 349.23, 293.66, 0,
      293.66, 349.23, 392.00, 440.00, 392.00, 349.23, 349.23, 0
    ];
    const bass = [
      174.61, 0, 174.61, 0, 220.00, 0, 220.00, 0,
      146.83, 0, 146.83, 0, 196.00, 0, 196.00, 0,
      174.61, 0, 174.61, 0, 130.81, 0, 130.81, 0,
      146.83, 0, 146.83, 0, 174.61, 0, 174.61, 0
    ];

    const stepDuration = 0.18;
    this.bgmStep = 0;

    this.bgmInterval = setInterval(() => {
      if (!this.ctx || this.isMasterMuted || this.isBgmMuted || !this.isBgmPlaying) return;
      const now = this.ctx.currentTime;
      const mNote = melody[this.bgmStep];
      const bNote = bass[this.bgmStep];

      if (mNote > 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(mNote, now);

        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 0.9);

        osc.connect(gain);
        gain.connect(this.bgmGain);

        osc.start(now);
        osc.stop(now + stepDuration);
      }

      if (bNote > 0) {
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = 'sine';
        bOsc.frequency.setValueAtTime(bNote, now);

        bGain.gain.setValueAtTime(0.18, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 1.4);

        bOsc.connect(bGain);
        bGain.connect(this.bgmGain);

        bOsc.start(now);
        bOsc.stop(now + stepDuration * 1.5);
      }

      this.bgmStep = (this.bgmStep + 1) % melody.length;
    }, stepDuration * 1000);
  }

  stopBGM() {
    this.isBgmPlaying = false;
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

/* ==========================================================================
   2. STORAGE, SETTINGS & LEADERBOARD MANAGER
   ========================================================================== */
const Storage = {
  BEST_SCORE_KEY: 'fruit_slicer_best_score',
  SOUND_MUTED_KEY: 'fruit_slicer_sound_muted',
  SFX_MUTED_KEY: 'fruit_slicer_sfx_muted',
  BGM_MUTED_KEY: 'fruit_slicer_bgm_muted',
  DIFFICULTY_KEY: 'fruit_slicer_difficulty',
  THEME_KEY: 'fruit_slicer_theme',
  HIGH_CONTRAST_KEY: 'fruit_slicer_high_contrast',
  REDUCED_MOTION_KEY: 'fruit_slicer_reduced_motion',
  TEXT_SIZE_KEY: 'fruit_slicer_text_size',
  HAPTICS_KEY: 'fruit_slicer_haptics',
  UX_LAB_SESSIONS_KEY: 'fruit_slicer_ux_lab_sessions',
  LEADERBOARD_KEY: 'fruit_slicer_leaderboard',
  ACHIEVEMENTS_KEY: 'fruit_slicer_achievements',

  getBestScore() {
    try {
      return parseInt(localStorage.getItem(this.BEST_SCORE_KEY) || '0', 10);
    } catch (e) {
      return 0;
    }
  },

  saveBestScore(score) {
    try {
      const current = this.getBestScore();
      if (score > current) {
        localStorage.setItem(this.BEST_SCORE_KEY, score.toString());
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  },

  getMasterMuted() {
    try {
      return localStorage.getItem(this.SOUND_MUTED_KEY) === 'true';
    } catch (e) {
      return false;
    }
  },

  saveMasterMuted(muted) {
    try {
      localStorage.setItem(this.SOUND_MUTED_KEY, muted ? 'true' : 'false');
    } catch (e) {}
  },

  getSfxMuted() {
    try {
      return localStorage.getItem(this.SFX_MUTED_KEY) === 'true';
    } catch (e) {
      return false;
    }
  },

  saveSfxMuted(muted) {
    try {
      localStorage.setItem(this.SFX_MUTED_KEY, muted ? 'true' : 'false');
    } catch (e) {}
  },

  getBgmMuted() {
    try {
      return localStorage.getItem(this.BGM_MUTED_KEY) === 'true';
    } catch (e) {
      return false;
    }
  },

  saveBgmMuted(muted) {
    try {
      localStorage.setItem(this.BGM_MUTED_KEY, muted ? 'true' : 'false');
    } catch (e) {}
  },

  getDifficulty() {
    try {
      return localStorage.getItem(this.DIFFICULTY_KEY) || 'medium';
    } catch (e) {
      return 'medium';
    }
  },

  saveDifficulty(diff) {
    try {
      localStorage.setItem(this.DIFFICULTY_KEY, diff);
    } catch (e) {}
  },

  getTheme() {
    try {
      return localStorage.getItem(this.THEME_KEY) || 'tropical';
    } catch (e) {
      return 'tropical';
    }
  },

  saveTheme(theme) {
    try {
      localStorage.setItem(this.THEME_KEY, theme);
    } catch (e) {}
  },

  getHighContrast() {
    try {
      return localStorage.getItem(this.HIGH_CONTRAST_KEY) === 'true';
    } catch (e) {
      return false;
    }
  },

  saveHighContrast(val) {
    try {
      localStorage.setItem(this.HIGH_CONTRAST_KEY, val ? 'true' : 'false');
    } catch (e) {}
  },

  getReducedMotion() {
    try {
      return localStorage.getItem(this.REDUCED_MOTION_KEY) === 'true';
    } catch (e) {
      return false;
    }
  },

  saveReducedMotion(val) {
    try {
      localStorage.setItem(this.REDUCED_MOTION_KEY, val ? 'true' : 'false');
    } catch (e) {}
  },

  getTextSize() {
    try {
      return localStorage.getItem(this.TEXT_SIZE_KEY) || 'medium';
    } catch (e) {
      return 'medium';
    }
  },

  saveTextSize(size) {
    try {
      localStorage.setItem(this.TEXT_SIZE_KEY, size);
    } catch (e) {}
  },

  getHaptics() {
    try {
      return localStorage.getItem(this.HAPTICS_KEY) !== 'false';
    } catch (e) {
      return true;
    }
  },

  saveHaptics(enabled) {
    try {
      localStorage.setItem(this.HAPTICS_KEY, enabled ? 'true' : 'false');
    } catch (e) {}
  },

  getUXLabSessions() {
    try {
      const data = localStorage.getItem(this.UX_LAB_SESSIONS_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  },

  saveUXLabSessions(sessions) {
    try {
      localStorage.setItem(this.UX_LAB_SESSIONS_KEY, JSON.stringify(sessions));
      return true;
    } catch (e) {
      return false;
    }
  },

  clearUXLabSessions() {
    try {
      localStorage.removeItem(this.UX_LAB_SESSIONS_KEY);
      return true;
    } catch (e) {
      return false;
    }
  },

  getLeaderboard() {
    try {
      const data = localStorage.getItem(this.LEADERBOARD_KEY);
      return data ? JSON.parse(data) : [
        { score: 450, diff: 'Hard', fruits: 38, date: 'Top Slicer' },
        { score: 320, diff: 'Medium', fruits: 26, date: 'Blade Master' },
        { score: 210, diff: 'Easy', fruits: 20, date: 'Apprentice' }
      ];
    } catch (e) {
      return [];
    }
  },

  addLeaderboardEntry(score, diff, fruits) {
    try {
      let list = this.getLeaderboard();
      const dateStr = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      list.push({ score, diff, fruits, date: dateStr });
      list.sort((a, b) => b.score - a.score);
      list = list.slice(0, 8); // Keep top 8
      localStorage.setItem(this.LEADERBOARD_KEY, JSON.stringify(list));
      return list;
    } catch (e) {
      return [];
    }
  },

  resetBestScoreAndLeaderboard() {
    try {
      localStorage.setItem(this.BEST_SCORE_KEY, '0');
      localStorage.setItem(this.LEADERBOARD_KEY, JSON.stringify([]));
      return true;
    } catch (e) {
      return false;
    }
  },

  getAchievements() {
    try {
      const data = localStorage.getItem(this.ACHIEVEMENTS_KEY);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      return {};
    }
  },

  unlockAchievement(key) {
    try {
      const ach = this.getAchievements();
      if (!ach[key]) {
        ach[key] = Date.now();
        localStorage.setItem(this.ACHIEVEMENTS_KEY, JSON.stringify(ach));
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }
};

/* ==========================================================================
   3. ACHIEVEMENTS DEFINITIONS
   ========================================================================== */
const ACHIEVEMENTS_DEF = [
  { id: 'first_blood', name: 'First Blood', desc: 'Slice your first flying fruit.', icon: '⚔️' },
  { id: 'combo_ninja', name: 'Combo Ninja', desc: 'Perform a 3x or higher combo.', icon: '⚡' },
  { id: 'golden_touch', name: 'Midas Touch', desc: 'Slice a rare Golden Fruit.', icon: '🌟' },
  { id: 'untouchable', name: 'Bomb Dodger', desc: 'Score 200+ points without slicing any bombs.', icon: '🛡️' },
  { id: 'fruit_frenzy', name: 'Fruit Frenzy', desc: 'Slice 40+ fruits in a single game.', icon: '🍉' },
  { id: 'master_ninja', name: 'Master Slicer', desc: 'Reach a score of 600 or higher.', icon: '👑' }
];

/* ==========================================================================
   4. FRUIT CONFIGURATIONS (7 Standard + 1 Rare Golden Fruit)
   ========================================================================== */
const FRUIT_TYPES = {
  apple: {
    type: 'apple',
    name: 'Apple',
    radius: 36,
    points: 10,
    color: '#eb4d4b',
    innerColor: '#fff5d7',
    peelColor: '#c0392b',
    juiceColors: ['#ff6b6b', '#ffa8a8', '#f8d7da', '#c0392b']
  },
  banana: {
    type: 'banana',
    name: 'Banana',
    radius: 34,
    points: 15,
    color: '#f1c40f',
    innerColor: '#fffae6',
    peelColor: '#d4ac0d',
    juiceColors: ['#f9ca24', '#f6e58d', '#fffa65', '#e1b12c']
  },
  orange: {
    type: 'orange',
    name: 'Orange',
    radius: 38,
    points: 20,
    color: '#f39c12',
    innerColor: '#ff9f43',
    peelColor: '#d35400',
    juiceColors: ['#ff9f43', '#feca57', '#e67e22', '#ffbe76']
  },
  strawberry: {
    type: 'strawberry',
    name: 'Strawberry',
    radius: 30,
    points: 25,
    color: '#ff4757',
    innerColor: '#ffa8a8',
    peelColor: '#b33939',
    juiceColors: ['#ff4757', '#ff6b81', '#fab1a0', '#c23616']
  },
  coconut: {
    type: 'coconut',
    name: 'Coconut',
    radius: 40,
    points: 30,
    color: '#6d4c41',
    innerColor: '#ffffff',
    peelColor: '#4e342e',
    juiceColors: ['#ffffff', '#f1f2f6', '#ced6e0', '#8d6e63']
  },
  pineapple: {
    type: 'pineapple',
    name: 'Pineapple',
    radius: 44,
    points: 40,
    color: '#e67e22',
    innerColor: '#ffeaa7',
    peelColor: '#b7791f',
    juiceColors: ['#feca57', '#ff9f43', '#fed330', '#2ed573']
  },
  watermelon: {
    type: 'watermelon',
    name: 'Watermelon',
    radius: 48,
    points: 50,
    color: '#27ae60',
    innerColor: '#ff4757',
    peelColor: '#2ecc71',
    juiceColors: ['#ff4757', '#ff6b81', '#2ed573', '#10ac84']
  },
  golden_fruit: {
    type: 'golden_fruit',
    name: 'Golden Dragon Fruit',
    radius: 44,
    points: 100,
    color: '#ffd700',
    innerColor: '#fff9c4',
    peelColor: '#ffa502',
    juiceColors: ['#ffd700', '#fffa65', '#ffffff', '#ffa502']
  }
};

const STANDARD_FRUIT_KEYS = ['apple', 'banana', 'orange', 'strawberry', 'coconut', 'pineapple', 'watermelon'];

/* ==========================================================================
   5. CANVAS VECTOR RENDERER
   ========================================================================== */
class FruitRenderer {
  static drawFruit(ctx, fruit) {
    ctx.save();
    ctx.translate(fruit.x, fruit.y);
    ctx.rotate(fruit.angle);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    this.drawFruitBody(ctx, fruit);
    ctx.restore();

    this.drawFruitBody(ctx, fruit);
    ctx.restore();
  }

  static drawFruitBody(ctx, fruit) {
    const r = fruit.radius;
    const type = fruit.type;

    if (type === 'golden_fruit') {
      const aura = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.5);
      aura.addColorStop(0, 'rgba(255, 215, 0, 0.6)');
      aura.addColorStop(0.7, 'rgba(255, 165, 2, 0.2)');
      aura.addColorStop(1, 'transparent');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 2, 0, 0, r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#fffa65');
      grad.addColorStop(0.8, '#ffd700');
      grad.addColorStop(1, '#e67e22');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#fffa65';
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * (r * 0.8), Math.sin(ang) * (r * 0.8), 5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(r * 0.9)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🌟', 0, 2);

    } else if (type === 'watermelon') {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.05, r * 0.95, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#27ae60';
      ctx.fill();

      ctx.strokeStyle = '#1e8449';
      ctx.lineWidth = r * 0.12;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(i * (r * 0.4), 0, r * 0.18, r * 0.9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.ellipse(-r * 0.35, -r * 0.3, r * 0.25, r * 0.12, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fill();

    } else if (type === 'apple') {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.7);
      ctx.bezierCurveTo(r * 0.85, -r, r * 1.15, 0, 0, r * 1.05);
      ctx.bezierCurveTo(-r * 1.15, 0, -r * 0.85, -r, 0, -r * 0.7);
      const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r * 1.1);
      grad.addColorStop(0, '#ff6b81');
      grad.addColorStop(0.7, '#eb4d4b');
      grad.addColorStop(1, '#9b1b1b');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, -r * 0.7);
      ctx.quadraticCurveTo(r * 0.2, -r * 1.2, r * 0.35, -r * 1.25);
      ctx.strokeStyle = '#6d4c41';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(r * 0.35, -r * 0.95, r * 0.28, r * 0.14, Math.PI / 5, 0, Math.PI * 2);
      ctx.fillStyle = '#2ed573';
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(-r * 0.4, -r * 0.25, r * 0.22, r * 0.1, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fill();

    } else if (type === 'orange') {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
      grad.addColorStop(0, '#ffa502');
      grad.addColorStop(0.8, '#ff7f50');
      grad.addColorStop(1, '#d35400');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, -r * 0.85, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#2ed573';
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.25, r * 0.12, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fill();

    } else if (type === 'banana') {
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, r * 0.4);
      ctx.quadraticCurveTo(0, -r * 0.9, r * 1.1, r * 0.5);
      ctx.quadraticCurveTo(0, -r * 0.2, -r * 1.1, r * 0.4);
      ctx.fillStyle = '#f1c40f';
      ctx.fill();
      ctx.strokeStyle = '#d4ac0d';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-r * 1.05, r * 0.4, 4, 0, Math.PI * 2);
      ctx.arc(r * 1.05, r * 0.5, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#594212';
      ctx.fill();

    } else if (type === 'strawberry') {
      ctx.beginPath();
      ctx.moveTo(0, r * 0.95);
      ctx.bezierCurveTo(-r * 1.1, r * 0.1, -r * 0.9, -r * 0.7, 0, -r * 0.5);
      ctx.bezierCurveTo(r * 0.9, -r * 0.7, r * 1.1, r * 0.1, 0, r * 0.95);
      const grad = ctx.createRadialGradient(-r * 0.2, -r * 0.1, 2, 0, 0, r);
      grad.addColorStop(0, '#ff6b81');
      grad.addColorStop(1, '#b33939');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.fillStyle = '#f6e58d';
      const seeds = [
        [-r*0.3, -r*0.1], [r*0.3, -r*0.1], [0, r*0.15],
        [-r*0.2, r*0.4], [r*0.2, r*0.4], [0, -r*0.3]
      ];
      seeds.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.beginPath();
      ctx.moveTo(0, -r * 0.5);
      ctx.lineTo(-r * 0.45, -r * 0.85);
      ctx.lineTo(-r * 0.15, -r * 0.6);
      ctx.lineTo(0, -r * 0.95);
      ctx.lineTo(r * 0.15, -r * 0.6);
      ctx.lineTo(r * 0.45, -r * 0.85);
      ctx.closePath();
      ctx.fillStyle = '#2ed573';
      ctx.fill();

    } else if (type === 'coconut') {
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#6d4c41';
      ctx.fill();
      ctx.strokeStyle = '#4e342e';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#3e2723';
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.3, 4, 0, Math.PI * 2);
      ctx.arc(r * 0.25, -r * 0.3, 4, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.05, 4.5, 0, Math.PI * 2);
      ctx.fill();

    } else if (type === 'pineapple') {
      ctx.beginPath();
      ctx.ellipse(0, r * 0.2, r * 0.75, r * 0.95, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e67e22';
      ctx.fill();

      ctx.strokeStyle = '#f39c12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = -3; i <= 3; i++) {
        ctx.moveTo(i * 12 - 20, -r * 0.4);
        ctx.lineTo(i * 12 + 20, r * 0.9);
        ctx.moveTo(i * 12 + 20, -r * 0.4);
        ctx.lineTo(i * 12 - 20, r * 0.9);
      }
      ctx.stroke();

      ctx.fillStyle = '#2ecc71';
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, -r * 0.5);
      ctx.lineTo(-r * 0.6, -r * 1.3);
      ctx.lineTo(-r * 0.15, -r * 0.8);
      ctx.lineTo(0, -r * 1.45);
      ctx.lineTo(r * 0.15, -r * 0.8);
      ctx.lineTo(r * 0.6, -r * 1.3);
      ctx.lineTo(r * 0.4, -r * 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  static drawFruitHalf(ctx, half) {
    ctx.save();
    ctx.translate(half.x, half.y);
    ctx.rotate(half.angle);

    const r = half.radius;
    const type = half.type;
    const side = half.side;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI, side === 1);
    ctx.closePath();
    ctx.clip();

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = FRUIT_TYPES[type].color;
    ctx.fill();

    if (type === 'golden_fruit') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#fff9c4';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd700';
      ctx.fill();

    } else if (type === 'watermelon') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fillStyle = '#ecf0f1';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      ctx.fillStyle = '#ff4757';
      ctx.fill();

      ctx.fillStyle = '#2d3436';
      for (let i = 1; i <= 5; i++) {
        const ang = (side === 1 ? 0 : Math.PI) + (i * Math.PI) / 6;
        const sx = Math.cos(ang) * (r * 0.55);
        const sy = Math.sin(ang) * (r * 0.55);
        ctx.beginPath();
        ctx.ellipse(sx, sy, 3, 2, ang, 0, Math.PI * 2);
        ctx.fill();
      }

    } else if (type === 'orange') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();

      ctx.fillStyle = '#ff9f43';
      const wedges = 6;
      for (let i = 0; i < wedges; i++) {
        const a1 = (side === 1 ? 0 : Math.PI) + (i * Math.PI) / wedges + 0.08;
        const a2 = a1 + (Math.PI / wedges) - 0.16;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 0.82, a1, a2);
        ctx.closePath();
        ctx.fill();
      }

    } else if (type === 'coconut') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.fillStyle = '#3e2723';
      ctx.fill();

    } else if (type === 'apple') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#fff5d7';
      ctx.fill();

      ctx.fillStyle = '#4b2316';
      ctx.beginPath();
      ctx.ellipse(0, (side === 1 ? -1 : 1) * (r * 0.25), 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

    } else if (type === 'strawberry') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#ffa8a8';
      ctx.fill();

    } else if (type === 'banana') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
      ctx.fillStyle = '#fffae6';
      ctx.fill();

    } else if (type === 'pineapple') {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#ffeaa7';
      ctx.fill();
    }

    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.restore();
  }

  static drawBomb(ctx, bomb) {
    ctx.save();
    ctx.translate(bomb.x, bomb.y);
    ctx.rotate(bomb.angle);

    const r = bomb.radius;

    const glowGrad = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.5);
    glowGrad.addColorStop(0, 'rgba(255, 71, 87, 0.3)');
    glowGrad.addColorStop(1, 'rgba(255, 71, 87, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    const bodyGrad = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 2, 0, 0, r);
    bodyGrad.addColorStop(0, '#57606f');
    bodyGrad.addColorStop(0.5, '#2f3542');
    bodyGrad.addColorStop(1, '#0c0f14');
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ff4757';
    ctx.font = `bold ${Math.round(r * 0.9)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💣', 0, 2);

    ctx.fillStyle = '#eccc68';
    ctx.beginPath();
    ctx.rect(-r * 0.22, -r - 7, r * 0.44, 7);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, -r - 7);
    ctx.bezierCurveTo(8, -r - 18, -12, -r - 28, 4, -r - 35);
    ctx.strokeStyle = '#c8d6e5';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    const sparkX = 4;
    const sparkY = -r - 35;
    const sparkGrad = ctx.createRadialGradient(sparkX, sparkY, 1, sparkX, sparkY, 16);
    sparkGrad.addColorStop(0, '#fff');
    sparkGrad.addColorStop(0.3, '#fffa65');
    sparkGrad.addColorStop(0.7, '#ff4757');
    sparkGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sparkGrad;
    ctx.beginPath();
    ctx.arc(sparkX, sparkY, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

/* ==========================================================================
   6. PARTICLE & SPLATTER ENGINE
   ========================================================================== */
class ParticleSystem {
  constructor() {
    this.particles = [];
    this.splatters = [];
  }

  createJuiceExplosion(x, y, colors, count = 26) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 130 + Math.random() * 400;
      const color = colors[Math.floor(Math.random() * colors.length)];
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 3 + Math.random() * 6,
        color,
        alpha: 1,
        life: 0.65 + Math.random() * 0.5,
        maxLife: 0.65 + Math.random() * 0.5,
        type: 'juice'
      });
    }

    this.splatters.push({
      x,
      y,
      radius: 20 + Math.random() * 28,
      color: colors[0],
      alpha: 0.45,
      life: 4.0,
      maxLife: 4.0
    });
  }

  createBombExplosion(x, y) {
    this.particles.push({
      x,
      y,
      radius: 10,
      maxRadius: 240,
      alpha: 1,
      life: 0.5,
      maxLife: 0.5,
      type: 'shockwave'
    });

    for (let i = 0; i < 48; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 100 + Math.random() * 520;
      const isFire = Math.random() > 0.35;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: isFire ? (8 + Math.random() * 14) : (14 + Math.random() * 22),
        color: isFire ? (Math.random() > 0.5 ? '#ff4757' : '#ffa502') : '#2f3542',
        alpha: 1,
        life: 0.7 + Math.random() * 0.6,
        maxLife: 0.7 + Math.random() * 0.6,
        type: isFire ? 'fire' : 'smoke'
      });
    }
  }

  createConfetti(width, height) {
    const colors = ['#ff4757', '#2ed573', '#ffa502', '#1e90ff', '#e056fd', '#ffd700'];
    for (let i = 0; i < 90; i++) {
      this.particles.push({
        x: Math.random() * width,
        y: -20 - Math.random() * 80,
        vx: (Math.random() - 0.5) * 180,
        vy: 140 + Math.random() * 250,
        vRot: (Math.random() - 0.5) * 8,
        angle: Math.random() * Math.PI,
        width: 8 + Math.random() * 8,
        height: 12 + Math.random() * 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        life: 3.5,
        maxLife: 3.5,
        type: 'confetti'
      });
    }
  }

  update(dt, gravity) {
    for (let i = this.splatters.length - 1; i >= 0; i--) {
      const s = this.splatters[i];
      s.life -= dt;
      s.alpha = Math.max(0, (s.life / s.maxLife) * 0.45);
      if (s.life <= 0) {
        this.splatters.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;

      if (p.type === 'shockwave') {
        p.radius += (p.maxRadius - p.radius) * 8 * dt;
        p.alpha = Math.max(0, p.life / p.maxLife);
      } else if (p.type === 'juice') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += gravity * 0.6 * dt;
        p.alpha = Math.max(0, p.life / p.maxLife);
      } else if (p.type === 'fire' || p.type === 'smoke') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.radius *= 0.98;
        p.alpha = Math.max(0, p.life / p.maxLife);
      } else if (p.type === 'confetti') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.vRot * dt;
        p.alpha = Math.max(0, p.life / p.maxLife);
      }

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  drawSplatters(ctx) {
    for (const s of this.splatters) {
      ctx.save();
      ctx.fillStyle = s.color;
      ctx.globalAlpha = s.alpha;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(s.x, s.y + s.radius * 0.6, s.radius * 0.35, s.radius * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawParticles(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;

      if (p.type === 'shockwave') {
        ctx.strokeStyle = `rgba(255, 71, 87, ${p.alpha})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'juice') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'fire') {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'smoke') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
      }

      ctx.restore();
    }
  }

  clear() {
    this.particles = [];
    this.splatters = [];
  }
}

/* ==========================================================================
   7. FLOATING LABELS (Floating Score Numbers & Warnings)
   ========================================================================== */
class FloatingTextManager {
  constructor() {
    this.texts = [];
  }

  add(x, y, text, color = '#ffd32a', fontSize = 28) {
    this.texts.push({
      x,
      y,
      text,
      color,
      fontSize,
      life: 0.9,
      maxLife: 0.9,
      vy: -90
    });
  }

  update(dt) {
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      t.y += t.vy * dt;
      if (t.life <= 0) {
        this.texts.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    for (const t of this.texts) {
      ctx.save();
      const progress = t.life / t.maxLife;
      ctx.globalAlpha = Math.max(0, progress);
      ctx.font = `bold ${t.fontSize}px 'Luckiest Guy', sans-serif`;
      ctx.fillStyle = t.color;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      ctx.shadowBlur = 8;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }

  clear() {
    this.texts = [];
  }
}

/* ==========================================================================
   7B. MODULE 7: UX LAB OBSERVER, FEEDBACK SURVEY & ANALYTICS DASHBOARD
   ========================================================================== */
const UX_TASKS_DEF = [
  { id: 'T1', shortName: 'Open & start game' },
  { id: 'T2', shortName: 'Rules / first slice' },
  { id: 'T3', shortName: 'Slice 5 fruits' },
  { id: 'T4', shortName: 'Avoid bombs / lives' },
  { id: 'T5', shortName: 'Reach 100+ points' },
  { id: 'T6', shortName: 'Restart / Main Menu' }
];

const UX_LIKERT_DEF = [
  'The game instructions were easy to understand.',
  'The game interface was visually attractive.',
  'The buttons and controls were easy to use.',
  'Navigation between screens was simple.',
  'The game was easy to learn.',
  'The game provided appropriate feedback.',
  'The difficulty level was appropriate.',
  'I enjoyed playing the game.'
];

class UXLabManager {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.minimized = false;
    this.participantId = 'P01';
    this.sessions = Storage.getUXLabSessions();
    this.currentRatings = [4, 4, 4, 4, 4, 4, 4, 4];
    this.lastRenderTick = 0;

    this.cacheDom();
    this.renderFeedbackLikert();
    this.ensureSession(this.participantId);
    this.bindEvents();
    this.renderObserverHUD();
  }

  cacheDom() {
    this.btnHeaderTrigger = document.getElementById('btn-ux-lab-header');
    this.btnSettingsTrigger = document.getElementById('btn-ux-lab-settings');

    this.observerPill = document.getElementById('ux-observer-pill');
    this.pillLabel = document.getElementById('ux-pill-label');
    this.observerHud = document.getElementById('ux-observer-hud');
    this.participantSelect = document.getElementById('ux-participant-select');
    this.btnMinimize = document.getElementById('btn-ux-minimize');
    this.btnCloseLab = document.getElementById('btn-ux-close-lab');
    this.sessionTimerEl = document.getElementById('ux-session-timer');
    this.activeTaskLabel = document.getElementById('ux-active-task-label');
    this.btnManualError = document.getElementById('btn-ux-manual-error');
    this.btnResetParticipant = document.getElementById('btn-ux-reset-participant');
    this.tasksListEl = document.getElementById('ux-tasks-list');
    this.btnOpenFeedback = document.getElementById('btn-ux-open-feedback');
    this.btnOpenDashboard = document.getElementById('btn-ux-open-dashboard');

    // Feedback Modal
    this.modalFeedback = document.getElementById('modal-ux-feedback');
    this.btnCloseFeedback = document.getElementById('btn-close-ux-feedback');
    this.feedbackParticipantSelect = document.getElementById('ux-feedback-participant');
    this.likertContainer = document.getElementById('ux-likert-container');
    this.feedbackForm = document.getElementById('ux-feedback-form');
    this.qDifficulties = document.getElementById('ux-q-difficulties');
    this.qLiked = document.getElementById('ux-q-liked');
    this.qImprovements = document.getElementById('ux-q-improvements');

    // Dashboard Modal
    this.modalDashboard = document.getElementById('modal-ux-dashboard');
    this.btnCloseDashboard = document.getElementById('btn-close-ux-dashboard');
    this.btnCloseDashboardBtn = document.getElementById('btn-close-ux-dashboard-btn');
    this.btnLoadSample = document.getElementById('btn-ux-load-sample');
    this.btnExport = document.getElementById('btn-ux-export');
    this.btnClearData = document.getElementById('btn-ux-clear-data');

    this.kpiCompletion = document.getElementById('ux-kpi-completion');
    this.kpiCompletionSub = document.getElementById('ux-kpi-completion-sub');
    this.kpiAvgTime = document.getElementById('ux-kpi-avgtime');
    this.kpiAvgTimeSub = document.getElementById('ux-kpi-avgtime-sub');
    this.kpiErrors = document.getElementById('ux-kpi-errors');
    this.kpiErrorsSub = document.getElementById('ux-kpi-errors-sub');
    this.kpiSatisfaction = document.getElementById('ux-kpi-satisfaction');
    this.kpiSatisfactionSub = document.getElementById('ux-kpi-satisfaction-sub');

    this.chartTasksCanvas = document.getElementById('ux-chart-tasks');
    this.chartSatisfactionCanvas = document.getElementById('ux-chart-satisfaction');
    this.participantCountEl = document.getElementById('ux-participant-count');
    this.sessionsTbody = document.getElementById('ux-sessions-tbody');
    this.exportContainer = document.getElementById('ux-export-container');
    this.exportPreview = document.getElementById('ux-export-preview');
    this.btnCopyExport = document.getElementById('btn-ux-copy-export');
  }

  createBlankSession(id) {
    const now = performance.now();
    return {
      participantId: id,
      timestamp: Date.now(),
      sessionStartPerf: now,
      tasks: UX_TASKS_DEF.map(t => ({
        id: t.id,
        shortName: t.shortName,
        completed: false,
        timeSec: 0,
        errors: 0,
        startPerf: now
      })),
      ratings: null,
      comments: { difficulties: '', liked: '', improvements: '' },
      telemetry: { missedFruits: 0, bombHits: 0, misClicks: 0 }
    };
  }

  ensureSession(id) {
    if (!this.sessions[id]) {
      this.sessions[id] = this.createBlankSession(id);
    } else {
      const now = performance.now();
      this.sessions[id].sessionStartPerf = now;
      this.sessions[id].tasks.forEach(t => {
        if (!t.startPerf) t.startPerf = now;
      });
    }
    return this.sessions[id];
  }

  getActiveSession() {
    return this.ensureSession(this.participantId);
  }

  getFirstUncompletedIdx(session = this.getActiveSession()) {
    return session.tasks.findIndex(t => !t.completed);
  }

  bindEvents() {
    if (this.btnHeaderTrigger) {
      this.btnHeaderTrigger.addEventListener('click', () => {
        this.game.sound.playClick();
        this.toggleLabMode(!this.active);
      });
    }

    if (this.btnSettingsTrigger) {
      this.btnSettingsTrigger.addEventListener('click', () => {
        this.game.sound.playClick();
        if (this.game.modalSettings) this.game.modalSettings.classList.add('hidden');
        this.toggleLabMode(true, false);
      });
    }

    if (this.btnMinimize) {
      this.btnMinimize.addEventListener('click', () => {
        this.game.sound.playClick();
        this.setMinimized(true);
      });
    }

    if (this.observerPill) {
      this.observerPill.addEventListener('click', () => {
        this.game.sound.playClick();
        this.setMinimized(false);
      });
    }

    if (this.btnCloseLab) {
      this.btnCloseLab.addEventListener('click', () => {
        this.game.sound.playClick();
        this.toggleLabMode(false);
      });
    }

    if (this.participantSelect) {
      this.participantSelect.addEventListener('change', (e) => {
        this.switchParticipant(e.target.value);
      });
    }

    if (this.feedbackParticipantSelect) {
      this.feedbackParticipantSelect.addEventListener('change', (e) => {
        this.switchParticipant(e.target.value);
        this.populateFeedbackModalForParticipant(e.target.value);
      });
    }

    if (this.btnManualError) {
      this.btnManualError.addEventListener('click', () => {
        this.game.sound.playClick();
        this.recordError('Manual Observer Flag');
      });
    }

    if (this.btnResetParticipant) {
      this.btnResetParticipant.addEventListener('click', () => {
        this.game.sound.playClick();
        this.resetCurrentParticipant();
      });
    }

    if (this.btnOpenFeedback) {
      this.btnOpenFeedback.addEventListener('click', () => {
        this.game.sound.playClick();
        this.openFeedbackModal();
      });
    }

    if (this.btnCloseFeedback) {
      this.btnCloseFeedback.addEventListener('click', () => {
        this.game.sound.playClick();
        this.modalFeedback.classList.add('hidden');
      });
    }

    if (this.feedbackForm) {
      this.feedbackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveFeedbackForm();
      });
    }

    if (this.btnOpenDashboard) {
      this.btnOpenDashboard.addEventListener('click', () => {
        this.game.sound.playClick();
        this.openDashboardModal();
      });
    }

    const closeDash = () => {
      this.game.sound.playClick();
      this.modalDashboard.classList.add('hidden');
    };
    if (this.btnCloseDashboard) this.btnCloseDashboard.addEventListener('click', closeDash);
    if (this.btnCloseDashboardBtn) this.btnCloseDashboardBtn.addEventListener('click', closeDash);

    if (this.btnLoadSample) {
      this.btnLoadSample.addEventListener('click', () => {
        this.game.sound.playClick();
        this.loadSampleDataset();
      });
    }

    if (this.btnExport) {
      this.btnExport.addEventListener('click', () => {
        this.game.sound.playClick();
        this.exportReportSummary();
      });
    }

    if (this.btnClearData) {
      this.btnClearData.addEventListener('click', () => {
        this.game.sound.playClick();
        Storage.clearUXLabSessions();
        this.sessions = {};
        this.ensureSession(this.participantId);
        this.renderObserverHUD();
        this.renderDashboard();
        if (this.exportContainer) this.exportContainer.classList.add('hidden');
        this.game.showAchievementToast('UX Lab Data Cleared', '🗑️');
      });
    }

    if (this.btnCopyExport && this.exportPreview) {
      this.btnCopyExport.addEventListener('click', () => {
        this.copyTextToClipboard(this.exportPreview.value);
        this.game.showAchievementToast('Copied to Clipboard', '📋');
      });
    }

    // Track mis-clicks outside interactive UI controls during menu/modal interactions
    if (this.game.gameContainer) {
      this.game.gameContainer.addEventListener('pointerdown', (e) => {
        if (!this.active) return;
        if (e.target.closest('#ux-observer-hud') || e.target.closest('#ux-observer-pill')) return;
        if (e.target.closest('#modal-ux-feedback') || e.target.closest('#modal-ux-dashboard')) return;

        // Slicing on the canvas during active gameplay is valid gameplay, not a mis-click
        if (this.game.state === 'PLAYING' && e.target === this.game.canvas) return;

        const isInteractive = e.target.closest('button, a, select, input, textarea, label, [role="button"], [role="tab"], [role="radio"]');
        if (!isInteractive) {
          this.recordError('Menu Mis-Click');
        }
      });
    }
  }

  toggleLabMode(enable, minimize = false) {
    this.active = enable;
    if (this.btnHeaderTrigger) {
      this.btnHeaderTrigger.classList.toggle('active', enable);
      this.btnHeaderTrigger.setAttribute('aria-pressed', enable ? 'true' : 'false');
    }
    if (enable) {
      this.ensureSession(this.participantId);
      this.setMinimized(minimize);
      this.renderObserverHUD();
      this.game.announceScreenReader(`UX Lab active for participant ${this.participantId}`);
    } else {
      if (this.observerHud) this.observerHud.classList.add('hidden');
      if (this.observerPill) this.observerPill.classList.add('hidden');
    }
  }

  setMinimized(min) {
    this.minimized = min;
    if (!this.active) return;
    if (min) {
      this.observerHud.classList.add('hidden');
      this.observerPill.classList.remove('hidden');
    } else {
      this.observerPill.classList.add('hidden');
      this.observerHud.classList.remove('hidden');
    }
  }

  switchParticipant(id) {
    this.participantId = id;
    if (this.participantSelect) this.participantSelect.value = id;
    if (this.feedbackParticipantSelect) this.feedbackParticipantSelect.value = id;
    this.ensureSession(id);
    this.renderObserverHUD();
  }

  resetCurrentParticipant() {
    this.sessions[this.participantId] = this.createBlankSession(this.participantId);
    this.persistSessions();
    this.renderObserverHUD();
    this.game.showAchievementToast(`${this.participantId} Session Reset`, '🧪');
  }

  persistSessions() {
    Storage.saveUXLabSessions(this.sessions);
  }

  /* --- Automatic Task & Telemetry Hooks --- */
  completeTask(taskIdx) {
    if (!this.active) return;
    const session = this.getActiveSession();
    const task = session.tasks[taskIdx];
    if (!task || task.completed) return;

    const now = performance.now();
    task.completed = true;
    task.timeSec = Number(Math.max(0.2, (now - (task.startPerf || session.sessionStartPerf)) / 1000).toFixed(2));

    // Set start timestamp for next uncompleted task if not already running gameplay
    const nextTask = session.tasks[taskIdx + 1];
    if (nextTask && !nextTask.completed && taskIdx === 0) {
      nextTask.startPerf = now;
    }

    this.persistSessions();
    this.renderObserverHUD();
  }

  recordError(reason, explicitTaskIdx = null) {
    if (!this.active) return;
    const session = this.getActiveSession();
    let idx = explicitTaskIdx;
    if (idx === null || idx < 0 || idx >= session.tasks.length) {
      idx = this.getFirstUncompletedIdx(session);
      if (idx === -1) idx = session.tasks.length - 1;
    }

    session.tasks[idx].errors += 1;
    if (reason === 'Bomb Hit') session.telemetry.bombHits += 1;
    else if (reason === 'Missed Fruit') session.telemetry.missedFruits += 1;
    else if (reason === 'Menu Mis-Click') session.telemetry.misClicks += 1;

    this.persistSessions();
    this.renderObserverHUD();
  }

  onHowToPlayOpened() {
    if (!this.active) return;
    this.completeTask(1); // T2
  }

  onGameStarted(isRestart = false) {
    if (!this.active) return;
    const session = this.getActiveSession();
    const now = performance.now();

    // Start gameplay task timers (T3, T4, T5) if uncompleted
    [2, 3, 4].forEach(i => {
      if (!session.tasks[i].completed) session.tasks[i].startPerf = now;
    });

    this.completeTask(0); // T1
    if (isRestart && session.tasks[0].completed) {
      this.completeTask(5); // T6
    }
  }

  onFruitSliced(score, fruitsSliced, timeLeft, lives) {
    if (!this.active) return;
    this.completeTask(1); // T2 (first slice demonstrates comprehension)
    if (fruitsSliced >= 5) this.completeTask(2); // T3
    if (score >= 100) this.completeTask(4); // T5
    if (fruitsSliced >= 10 && lives > 0 && timeLeft <= 42) this.completeTask(3); // T4
  }

  onBombHit() {
    if (!this.active) return;
    this.recordError('Bomb Hit', 3); // T4
  }

  onMissedFruit() {
    if (!this.active || this.game.state !== 'PLAYING') return;
    const session = this.getActiveSession();
    const targetIdx = !session.tasks[2].completed ? 2 : 3;
    this.recordError('Missed Fruit', targetIdx);
  }

  onGameEnded(livesRemaining, fruitsSliced) {
    if (!this.active) return;
    const session = this.getActiveSession();
    if (livesRemaining > 0 && fruitsSliced > 0) {
      this.completeTask(3); // T4 survived round
    }
    if (!session.tasks[5].completed) {
      session.tasks[5].startPerf = performance.now();
    }
    this.persistSessions();
    this.renderObserverHUD();
  }

  onReturnHome() {
    if (!this.active) return;
    const session = this.getActiveSession();
    if (session.tasks[0].completed) {
      this.completeTask(5); // T6
    }
  }

  updateLiveTimer(nowMs) {
    if (!this.active || this.minimized || !this.sessionTimerEl) return;
    if (nowMs - this.lastRenderTick < 150) return;
    this.lastRenderTick = nowMs;
    const session = this.getActiveSession();
    const elapsed = Math.max(0, (nowMs - session.sessionStartPerf) / 1000);
    this.sessionTimerEl.textContent = `${elapsed.toFixed(1)}s`;
  }

  renderObserverHUD() {
    if (!this.tasksListEl) return;
    const session = this.getActiveSession();
    const completedCount = session.tasks.filter(t => t.completed).length;
    const activeIdx = this.getFirstUncompletedIdx(session);

    if (this.pillLabel) {
      this.pillLabel.textContent = `UX Lab: ${this.participantId} • ${completedCount}/6`;
    }
    if (this.activeTaskLabel) {
      this.activeTaskLabel.textContent = activeIdx === -1 ? 'All 6 Done!' : `Active: ${session.tasks[activeIdx].id}`;
    }

    this.tasksListEl.innerHTML = session.tasks.map((t, idx) => `
      <li class="ux-task-item ${t.completed ? 'completed' : ''} ${idx === activeIdx ? 'active-task' : ''}">
        <span class="ux-task-name">${t.id}: ${t.shortName}</span>
        <div class="ux-task-metrics">
          <span>${t.completed ? t.timeSec.toFixed(1) + 's' : '--'}</span>
          <span>${t.errors}e</span>
          <button type="button" class="ux-task-status ${t.completed ? 'yes' : 'no'}" data-ux-toggle-idx="${idx}" title="Toggle completion status">
            ${t.completed ? 'YES' : 'NO'}
          </button>
        </div>
      </li>
    `).join('');

    this.tasksListEl.querySelectorAll('[data-ux-toggle-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.uxToggleIdx, 10);
        const target = session.tasks[idx];
        if (!target) return;
        target.completed = !target.completed;
        if (target.completed && target.timeSec === 0) {
          target.timeSec = Number(Math.max(0.5, (performance.now() - target.startPerf) / 1000).toFixed(2));
        }
        this.persistSessions();
        this.renderObserverHUD();
      });
    });
  }

  /* --- Post-Game 8-Item Likert Feedback Modal --- */
  renderFeedbackLikert() {
    if (!this.likertContainer) return;
    this.likertContainer.innerHTML = UX_LIKERT_DEF.map((question, qIdx) => {
      const val = this.currentRatings[qIdx] || 4;
      const pills = [1, 2, 3, 4, 5].map(score => `
        <button type="button" class="ux-likert-btn ${val === score ? 'active' : ''}" data-q-idx="${qIdx}" data-score="${score}" role="radio" aria-checked="${val === score ? 'true' : 'false'}">
          ${score}
        </button>
      `).join('');
      return `
        <div class="ux-likert-row">
          <div class="ux-likert-q">${qIdx + 1}. ${question}</div>
          <div class="ux-likert-scale" role="radiogroup" aria-label="Question ${qIdx + 1} rating">${pills}</div>
        </div>
      `;
    }).join('');

    this.likertContainer.querySelectorAll('.ux-likert-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const qIdx = parseInt(btn.dataset.qIdx, 10);
        const score = parseInt(btn.dataset.score, 10);
        this.currentRatings[qIdx] = score;
        const siblings = this.likertContainer.querySelectorAll(`.ux-likert-btn[data-q-idx="${qIdx}"]`);
        siblings.forEach(s => {
          const isAct = parseInt(s.dataset.score, 10) === score;
          s.classList.toggle('active', isAct);
          s.setAttribute('aria-checked', isAct ? 'true' : 'false');
        });
        this.game.sound.playClick();
      });
    });
  }

  openFeedbackModal() {
    if (!this.modalFeedback) return;
    if (this.feedbackParticipantSelect) this.feedbackParticipantSelect.value = this.participantId;
    this.populateFeedbackModalForParticipant(this.participantId);
    this.modalFeedback.classList.remove('hidden');
  }

  populateFeedbackModalForParticipant(id) {
    const session = this.ensureSession(id);
    this.currentRatings = Array.isArray(session.ratings) && session.ratings.length === 8
      ? [...session.ratings]
      : [4, 4, 4, 4, 4, 4, 4, 4];
    this.renderFeedbackLikert();

    const c = session.comments || {};
    if (this.qDifficulties) this.qDifficulties.value = c.difficulties || '';
    if (this.qLiked) this.qLiked.value = c.liked || '';
    if (this.qImprovements) this.qImprovements.value = c.improvements || '';
  }

  saveFeedbackForm() {
    const id = this.feedbackParticipantSelect ? this.feedbackParticipantSelect.value : this.participantId;
    const session = this.ensureSession(id);
    session.ratings = [...this.currentRatings];
    session.comments = {
      difficulties: this.qDifficulties ? this.qDifficulties.value.trim() : '',
      liked: this.qLiked ? this.qLiked.value.trim() : '',
      improvements: this.qImprovements ? this.qImprovements.value.trim() : ''
    };
    session.timestamp = Date.now();
    this.persistSessions();

    this.modalFeedback.classList.add('hidden');
    this.game.showAchievementToast(`${id} Feedback Saved!`, '📝');
    this.openDashboardModal();
  }

  /* --- Data Aggregation, Charts & CSV Export --- */
  openDashboardModal() {
    if (!this.modalDashboard) return;
    this.modalDashboard.classList.remove('hidden');
    requestAnimationFrame(() => this.renderDashboard());
  }

  getAggregatedMetrics() {
    const allList = Object.values(this.sessions).filter(s =>
      s && (s.ratings !== null || s.tasks.some(t => t.completed || t.errors > 0))
    );
    const userCount = allList.length;

    let totalCompleted = 0;
    let totalTasks = userCount * 6;
    let totalTimeAllUsers = 0;
    let totalErrors = 0;

    const perTask = UX_TASKS_DEF.map(t => ({
      id: t.id,
      shortName: t.shortName,
      completedCount: 0,
      timeSum: 0,
      errorSum: 0,
      avgTime: 0
    }));

    let ratedCount = 0;
    let totalRatingSum = 0;
    const criteriaSums = new Array(8).fill(0);

    allList.forEach(s => {
      s.tasks.forEach((t, idx) => {
        if (t.completed) {
          totalCompleted += 1;
          totalTimeAllUsers += (t.timeSec || 0);
          perTask[idx].completedCount += 1;
          perTask[idx].timeSum += (t.timeSec || 0);
        }
        totalErrors += (t.errors || 0);
        perTask[idx].errorSum += (t.errors || 0);
      });

      if (Array.isArray(s.ratings) && s.ratings.length === 8) {
        ratedCount += 1;
        s.ratings.forEach((r, qIdx) => {
          totalRatingSum += r;
          criteriaSums[qIdx] += r;
        });
      }
    });

    perTask.forEach(pt => {
      pt.avgTime = pt.completedCount > 0 ? pt.timeSum / pt.completedCount : 0;
    });

    const completionRate = totalTasks > 0 ? (totalCompleted / totalTasks) * 100 : 0;
    const avgTimePerUser = userCount > 0 ? totalTimeAllUsers / userCount : 0;
    const avgPerTaskTime = totalCompleted > 0 ? totalTimeAllUsers / totalCompleted : 0;
    const maxRatingPossible = ratedCount * 8 * 5;
    const satisfactionPct = maxRatingPossible > 0 ? (totalRatingSum / maxRatingPossible) * 100 : 0;
    const avgLikertOverall = ratedCount > 0 ? totalRatingSum / (ratedCount * 8) : 0;
    const susEquivalent = ratedCount > 0 ? ((avgLikertOverall - 1) / 4) * 100 : 0;
    const criteriaAvgs = criteriaSums.map(sum => (ratedCount > 0 ? sum / ratedCount : 0));

    return {
      sessions: allList,
      userCount,
      ratedCount,
      totalCompleted,
      totalTasks,
      completionRate,
      avgTimePerUser,
      avgPerTaskTime,
      totalErrors,
      satisfactionPct,
      susEquivalent,
      perTask,
      criteriaAvgs
    };
  }

  renderDashboard() {
    const m = this.getAggregatedMetrics();

    if (this.kpiCompletion) this.kpiCompletion.textContent = `${m.completionRate.toFixed(1)}%`;
    if (this.kpiCompletionSub) this.kpiCompletionSub.textContent = `${m.totalCompleted} / ${m.totalTasks} tasks`;
    if (this.kpiAvgTime) this.kpiAvgTime.textContent = `${m.avgTimePerUser.toFixed(1)}s`;
    if (this.kpiAvgTimeSub) this.kpiAvgTimeSub.textContent = `Per-task avg: ${m.avgPerTaskTime.toFixed(1)}s`;
    if (this.kpiErrors) this.kpiErrors.textContent = `${m.totalErrors}`;
    if (this.kpiErrorsSub) this.kpiErrorsSub.textContent = `${(m.userCount ? m.totalErrors / m.userCount : 0).toFixed(1)} / user`;
    if (this.kpiSatisfaction) this.kpiSatisfaction.textContent = `${m.satisfactionPct.toFixed(1)}%`;
    if (this.kpiSatisfactionSub) this.kpiSatisfactionSub.textContent = `SUS eq: ${m.susEquivalent.toFixed(0)} / 100`;
    if (this.participantCountEl) this.participantCountEl.textContent = m.userCount;

    if (this.sessionsTbody) {
      if (m.sessions.length === 0) {
        this.sessionsTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:18px; color:var(--color-dim);">No participant records yet. Complete tasks or click "Load Sample 4-User Dataset".</td></tr>`;
      } else {
        this.sessionsTbody.innerHTML = m.sessions.map(s => {
          const done = s.tasks.filter(t => t.completed).length;
          const time = s.tasks.reduce((acc, t) => acc + (t.completed ? (t.timeSec || 0) : 0), 0);
          const errs = s.tasks.reduce((acc, t) => acc + (t.errors || 0), 0);
          const sat = Array.isArray(s.ratings)
            ? `${((s.ratings.reduce((a, b) => a + b, 0) / 40) * 100).toFixed(0)}%`
            : 'Pending';
          const note = s.comments && (s.comments.liked || s.comments.difficulties)
            ? (s.comments.liked || s.comments.difficulties).slice(0, 42)
            : '—';
          return `
            <tr>
              <td><strong>${s.participantId}</strong></td>
              <td>${done}/6</td>
              <td>${time.toFixed(1)}s</td>
              <td>${errs}</td>
              <td>${sat}</td>
              <td>${note}</td>
            </tr>
          `;
        }).join('');
      }
    }

    this.drawTasksChart(m.perTask);
    this.drawSatisfactionChart(m.criteriaAvgs);
  }

  prepareChartCanvas(canvas) {
    if (!canvas) return null;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 360;
    const h = canvas.clientHeight || 220;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  drawTasksChart(perTask) {
    const setup = this.prepareChartCanvas(this.chartTasksCanvas);
    if (!setup) return;
    const { ctx, w, h } = setup;

    const pad = { top: 30, right: 16, bottom: 34, left: 34 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;

    const maxTime = Math.max(10, ...perTask.map(t => t.avgTime));
    const maxErr = Math.max(3, ...perTask.map(t => t.errorSum));

    // Legend
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = '#00d2d3';
    ctx.fillRect(pad.left, 8, 10, 10);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Avg Time (s)', pad.left + 14, 17);

    ctx.fillStyle = '#ff4757';
    ctx.fillRect(pad.left + 100, 8, 10, 10);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Errors', pad.left + 114, 17);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (ch * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
    }

    const slotW = cw / perTask.length;
    const barW = Math.min(18, slotW * 0.3);

    perTask.forEach((t, idx) => {
      const cx = pad.left + slotW * idx + slotW / 2;

      // Time bar (Cyan)
      const th = (t.avgTime / maxTime) * ch;
      const tx = cx - barW - 2;
      const ty = pad.top + ch - th;
      ctx.fillStyle = '#00d2d3';
      ctx.fillRect(tx, ty, barW, th);

      ctx.fillStyle = '#a5f3fc';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${t.avgTime.toFixed(1)}`, tx + barW / 2, ty - 4);

      // Error bar (Coral)
      const eh = (t.errorSum / maxErr) * ch;
      const ex = cx + 2;
      const ey = pad.top + ch - eh;
      ctx.fillStyle = '#ff4757';
      ctx.fillRect(ex, ey, barW, eh);

      ctx.fillStyle = '#fda4af';
      ctx.fillText(`${t.errorSum}`, ex + barW / 2, ey - 4);

      // X-axis label
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(t.id, cx, h - 12);
    });
  }

  drawSatisfactionChart(criteriaAvgs) {
    const setup = this.prepareChartCanvas(this.chartSatisfactionCanvas);
    if (!setup) return;
    const { ctx, w, h } = setup;

    const pad = { top: 26, right: 14, bottom: 34, left: 30 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;

    // 1-5 Likert Horizontal Grid
    ctx.font = '10px sans-serif';
    for (let v = 0; v <= 5; v++) {
      const y = pad.top + ch - (v / 5) * ch;
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.fillText(`${v}`, pad.left - 6, y + 3);
    }

    const slotW = cw / 8;
    const barW = Math.min(26, slotW * 0.56);

    criteriaAvgs.forEach((avg, idx) => {
      const cx = pad.left + slotW * idx + slotW / 2;
      const bh = (avg / 5) * ch;
      const bx = cx - barW / 2;
      const by = pad.top + ch - bh;

      ctx.fillStyle = avg >= 4.0 ? '#2ed573' : avg >= 3.0 ? '#ffd32a' : '#ff4757';
      ctx.fillRect(bx, by, barW, bh);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(avg > 0 ? avg.toFixed(1) : '0', cx, by - 5);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(`Q${idx + 1}`, cx, h - 12);
    });
  }

  loadSampleDataset() {
    const now = performance.now();
    const samples = {
      P01: {
        participantId: 'P01',
        timestamp: Date.now() - 300000,
        sessionStartPerf: now,
        tasks: [
          { id: 'T1', shortName: UX_TASKS_DEF[0].shortName, completed: true, timeSec: 2.1, errors: 0, startPerf: now },
          { id: 'T2', shortName: UX_TASKS_DEF[1].shortName, completed: true, timeSec: 4.5, errors: 0, startPerf: now },
          { id: 'T3', shortName: UX_TASKS_DEF[2].shortName, completed: true, timeSec: 8.2, errors: 1, startPerf: now },
          { id: 'T4', shortName: UX_TASKS_DEF[3].shortName, completed: true, timeSec: 24.4, errors: 0, startPerf: now },
          { id: 'T5', shortName: UX_TASKS_DEF[4].shortName, completed: true, timeSec: 15.6, errors: 0, startPerf: now },
          { id: 'T6', shortName: UX_TASKS_DEF[5].shortName, completed: true, timeSec: 2.4, errors: 0, startPerf: now }
        ],
        ratings: [5, 5, 5, 5, 5, 4, 4, 5],
        comments: {
          difficulties: 'None, slicing felt immediate on desktop mouse.',
          liked: 'Glowing katana trail and combo sound effects.',
          improvements: 'Add a practice mode without bombs.'
        },
        telemetry: { missedFruits: 1, bombHits: 0, misClicks: 0 }
      },
      P02: {
        participantId: 'P02',
        timestamp: Date.now() - 220000,
        sessionStartPerf: now,
        tasks: [
          { id: 'T1', shortName: UX_TASKS_DEF[0].shortName, completed: true, timeSec: 3.4, errors: 0, startPerf: now },
          { id: 'T2', shortName: UX_TASKS_DEF[1].shortName, completed: true, timeSec: 6.8, errors: 1, startPerf: now },
          { id: 'T3', shortName: UX_TASKS_DEF[2].shortName, completed: true, timeSec: 10.9, errors: 2, startPerf: now },
          { id: 'T4', shortName: UX_TASKS_DEF[3].shortName, completed: true, timeSec: 27.1, errors: 1, startPerf: now },
          { id: 'T5', shortName: UX_TASKS_DEF[4].shortName, completed: true, timeSec: 19.3, errors: 0, startPerf: now },
          { id: 'T6', shortName: UX_TASKS_DEF[5].shortName, completed: true, timeSec: 3.1, errors: 0, startPerf: now }
        ],
        ratings: [4, 5, 4, 4, 5, 5, 4, 5],
        comments: {
          difficulties: 'Hit 1 bomb when fruits crossed paths on mobile portrait.',
          liked: 'Bottom navigation bar and responsive portrait layout.',
          improvements: 'Show slight warning shimmer right before bombs appear.'
        },
        telemetry: { missedFruits: 2, bombHits: 1, misClicks: 1 }
      },
      P03: {
        participantId: 'P03',
        timestamp: Date.now() - 140000,
        sessionStartPerf: now,
        tasks: [
          { id: 'T1', shortName: UX_TASKS_DEF[0].shortName, completed: true, timeSec: 1.9, errors: 0, startPerf: now },
          { id: 'T2', shortName: UX_TASKS_DEF[1].shortName, completed: true, timeSec: 3.9, errors: 0, startPerf: now },
          { id: 'T3', shortName: UX_TASKS_DEF[2].shortName, completed: true, timeSec: 7.4, errors: 0, startPerf: now },
          { id: 'T4', shortName: UX_TASKS_DEF[3].shortName, completed: true, timeSec: 22.8, errors: 0, startPerf: now },
          { id: 'T5', shortName: UX_TASKS_DEF[4].shortName, completed: true, timeSec: 13.8, errors: 0, startPerf: now },
          { id: 'T6', shortName: UX_TASKS_DEF[5].shortName, completed: true, timeSec: 2.0, errors: 0, startPerf: now }
        ],
        ratings: [5, 5, 5, 5, 5, 5, 5, 5],
        comments: {
          difficulties: 'Very intuitive, zero confusion.',
          liked: 'Golden dragon fruit confetti and Sunset Dojo theme.',
          improvements: 'More special power-up fruits.'
        },
        telemetry: { missedFruits: 0, bombHits: 0, misClicks: 0 }
      },
      P04: {
        participantId: 'P04',
        timestamp: Date.now() - 60000,
        sessionStartPerf: now,
        tasks: [
          { id: 'T1', shortName: UX_TASKS_DEF[0].shortName, completed: true, timeSec: 4.2, errors: 1, startPerf: now },
          { id: 'T2', shortName: UX_TASKS_DEF[1].shortName, completed: true, timeSec: 7.5, errors: 0, startPerf: now },
          { id: 'T3', shortName: UX_TASKS_DEF[2].shortName, completed: true, timeSec: 12.1, errors: 2, startPerf: now },
          { id: 'T4', shortName: UX_TASKS_DEF[3].shortName, completed: false, timeSec: 0, errors: 3, startPerf: now },
          { id: 'T5', shortName: UX_TASKS_DEF[4].shortName, completed: true, timeSec: 21.5, errors: 0, startPerf: now },
          { id: 'T6', shortName: UX_TASKS_DEF[5].shortName, completed: true, timeSec: 3.6, errors: 0, startPerf: now }
        ],
        ratings: [4, 4, 4, 5, 4, 4, 3, 4],
        comments: {
          difficulties: 'Hard mode bombs spawned quickly before I reacted.',
          liked: 'High-contrast mode and clear tablet layout.',
          improvements: 'Slightly larger bomb fuse sparks.'
        },
        telemetry: { missedFruits: 2, bombHits: 3, misClicks: 1 }
      }
    };

    this.sessions = { ...this.sessions, ...samples };
    this.persistSessions();
    this.renderObserverHUD();
    this.renderDashboard();
    this.game.showAchievementToast('Sample 4-User Dataset Loaded', '📊');
  }

  exportReportSummary() {
    const m = this.getAggregatedMetrics();
    const csvLines = [
      'Participant,TasksCompleted,CompletionRatePct,TotalTimeSec,Errors,SatisfactionPct,Difficulties,MostLiked,Improvements'
    ];
    m.sessions.forEach(s => {
      const done = s.tasks.filter(t => t.completed).length;
      const rate = ((done / 6) * 100).toFixed(1);
      const time = s.tasks.reduce((a, t) => a + (t.completed ? (t.timeSec || 0) : 0), 0).toFixed(2);
      const errs = s.tasks.reduce((a, t) => a + (t.errors || 0), 0);
      const sat = Array.isArray(s.ratings) ? ((s.ratings.reduce((a, b) => a + b, 0) / 40) * 100).toFixed(1) : 'N/A';
      const esc = (str) => `"${(str || '').replace(/"/g, '""')}"`;
      csvLines.push([s.participantId, done, rate, time, errs, sat, esc(s.comments?.difficulties), esc(s.comments?.liked), esc(s.comments?.improvements)].join(','));
    });

    const summary = [
      `=== MODULE 7 UX LAB REPORT SUMMARY ===`,
      `Participants: ${m.userCount} | Task Completion Rate: ${m.completionRate.toFixed(1)}% (${m.totalCompleted}/${m.totalTasks})`,
      `Avg Time/User: ${m.avgTimePerUser.toFixed(2)}s | Per-Task Avg: ${m.avgPerTaskTime.toFixed(2)}s`,
      `Total Errors: ${m.totalErrors} | User Satisfaction: ${m.satisfactionPct.toFixed(1)}% (SUS eq: ${m.susEquivalent.toFixed(0)}/100)`,
      ``,
      `--- CSV TABLE ---`,
      ...csvLines
    ].join('\n');

    if (this.exportContainer && this.exportPreview) {
      this.exportPreview.value = summary;
      this.exportContainer.classList.remove('hidden');
    }
    this.copyTextToClipboard(summary);

    // Also offer downloadable CSV
    try {
      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'fruit-slicer-ux-lab-report.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {}

    this.game.showAchievementToast('Report Exported & Copied!', '📋');
  }

  copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  }
}

/* ==========================================================================
   8. MAIN GAME ENGINE
   ========================================================================== */
class FruitSlicerGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Subsystems
    this.sound = new SoundSystem();
    this.particles = new ParticleSystem();
    this.floatingTexts = new FloatingTextManager();

    // Game States: 'START', 'PLAYING', 'PAUSED', 'GAMEOVER'
    this.state = 'START';
    this.difficulty = Storage.getDifficulty();
    this.currentTheme = Storage.getTheme();
    this.isHighContrast = Storage.getHighContrast();
    this.isReducedMotion = Storage.getReducedMotion();
    this.textSize = Storage.getTextSize();
    this.hapticsEnabled = Storage.getHaptics();
    this.simMode = 'auto';

    // Gameplay Variables
    this.score = 0;
    this.bestScore = Storage.getBestScore();
    this.timeLeft = 60.0;
    this.lives = 3;
    this.fruitsSliced = 0;
    this.goldenFruitsSliced = 0;
    this.bombsHit = 0;
    this.totalSwipes = 0;
    this.successfulSwipes = 0;
    this.maxCombo = 0;

    // Physics & Spawning
    this.fruits = [];
    this.halves = [];
    this.bombs = [];
    this.gravity = 650;
    this.spawnTimer = 0;
    this.spawnInterval = 1.6;

    // Pointer & Multi-Touch Blade Trails
    this.isPointerDown = false;
    this.pointerTrail = [];
    this.activePointers = new Map();
    this.fadingTrails = [];
    this.trailMaxTime = 0.16;
    this.comboCounter = 0;

    // Visual FX
    this.screenShakeTime = 0;
    this.screenShakeIntensity = 0;

    // Timestep
    this.lastTime = 0;
    this.ambientFruits = [];

    // Cache DOM Elements & Wire
    this.cacheDom();
    this.setGameStateClass('START');
    this.applyTheme(this.currentTheme);
    this.applyHighContrast(this.isHighContrast);
    this.applyReducedMotion(this.isReducedMotion);
    this.applyTextSize(this.textSize);
    this.applyHaptics(this.hapticsEnabled);
    this.initSimulator();
    this.resize();
    this.bindEvents();
    this.initAudioState();
    this.initAmbientFruits();
    this.setDifficulty(this.difficulty, false);
    this.uxLab = new UXLabManager(this);

    // Start requestAnimationFrame loop
    requestAnimationFrame((t) => this.loop(t));
  }

  cacheDom() {
    // HUD
    this.hud = document.getElementById('game-hud');
    this.hudScore = document.getElementById('hud-score');
    this.hudBest = document.getElementById('hud-best-score');
    this.hudTimer = document.getElementById('hud-timer');
    this.hudDiffPill = document.getElementById('hud-diff-pill');
    this.timerCard = document.getElementById('timer-card');
    this.hudLives = document.querySelectorAll('#hud-lives .heart');
    this.announcerOverlay = document.getElementById('announcer-overlay');
    this.srAnnouncements = document.getElementById('sr-announcements');

    // Toast
    this.achievementToast = document.getElementById('achievement-toast');
    this.toastName = document.getElementById('toast-name');

    // Screens & Overlays
    this.screenStart = document.getElementById('screen-start');
    this.screenPause = document.getElementById('screen-pause');
    this.screenGameOver = document.getElementById('screen-game-over');
    this.modalHowToPlay = document.getElementById('modal-how-to-play');
    this.modalLeaderboard = document.getElementById('modal-leaderboard');
    this.modalAchievements = document.getElementById('modal-achievements');
    this.modalSettings = document.getElementById('modal-settings');
    this.modalConfirmReset = document.getElementById('modal-confirm-reset');

    // Buttons
    this.btnPlay = document.getElementById('btn-play');
    this.btnHowToPlay = document.getElementById('btn-how-to-play');
    this.btnCloseInstructions = document.getElementById('btn-close-instructions');
    this.btnHowToPlayOk = document.getElementById('btn-how-to-play-ok');
    this.btnLeaderboard = document.getElementById('btn-leaderboard');
    this.btnCloseLeaderboard = document.getElementById('btn-close-leaderboard');
    this.btnCloseLeaderboardBtn = document.getElementById('btn-close-leaderboard-btn');
    this.btnLeaderboardOver = document.getElementById('btn-leaderboard-over');
    this.btnAchievements = document.getElementById('btn-achievements');
    this.btnCloseAchievements = document.getElementById('btn-close-achievements');
    this.btnCloseAchievementsBtn = document.getElementById('btn-close-achievements-btn');
    this.btnSettings = document.getElementById('btn-settings');
    this.btnSettingsPause = document.getElementById('btn-settings-pause');
    this.btnCloseSettings = document.getElementById('btn-close-settings');
    this.btnCloseSettingsBtn = document.getElementById('btn-close-settings-btn');
    this.btnResetScoreTrigger = document.getElementById('btn-reset-score-trigger');
    this.btnConfirmResetYes = document.getElementById('btn-confirm-reset-yes');
    this.btnConfirmResetNo = document.getElementById('btn-confirm-reset-no');

    // Sound Toggles
    this.btnSoundToggleHud = document.getElementById('btn-sound-toggle-hud');
    this.btnToggleSfx = document.getElementById('btn-toggle-sfx');
    this.btnToggleBgm = document.getElementById('btn-toggle-bgm');

    // Gameplay Controls
    this.btnPause = document.getElementById('btn-pause');
    this.btnResume = document.getElementById('btn-resume');
    this.btnRestartPause = document.getElementById('btn-restart-pause');
    this.btnHomePause = document.getElementById('btn-home-pause');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnHomeOver = document.getElementById('btn-home-over');

    // Difficulty buttons
    this.diffButtons = document.querySelectorAll('.diff-btn');
    this.settingsDiffButtons = document.querySelectorAll('.setting-chip-btn');
    this.themeButtons = document.querySelectorAll('.setting-theme-btn');

    // Accessibility Controls (Module 5)
    this.btnToggleContrast = document.getElementById('btn-toggle-contrast');
    this.btnToggleMotion = document.getElementById('btn-toggle-motion');
    this.btnToggleHaptics = document.getElementById('btn-toggle-haptics');
    this.textSizeButtons = document.querySelectorAll('.setting-size-btn');
    this.livesSrText = document.getElementById('lives-sr-text');

    // Module 6: Simulator, Mobile Navigation, Drawer & Tabs
    this.simulatorToolbar = document.getElementById('simulator-toolbar');
    this.btnSimExpand = document.getElementById('btn-sim-expand');
    this.btnSimCollapse = document.getElementById('btn-sim-collapse');
    this.btnSimFlip = document.getElementById('btn-sim-flip');
    this.simDimensions = document.getElementById('sim-dimensions');
    this.simButtons = document.querySelectorAll('.sim-btn[data-sim]');
    this.viewportStage = document.getElementById('viewport-stage');
    this.deviceFrame = document.getElementById('device-frame');
    this.gameContainer = document.getElementById('game-container');

    this.btnSoundToggleMobile = document.getElementById('btn-sound-toggle-mobile');
    this.btnHamburger = document.getElementById('btn-hamburger');
    this.btnCloseDrawer = document.getElementById('btn-close-drawer');
    this.drawerBackdrop = document.getElementById('drawer-backdrop');
    this.mobileDrawer = document.getElementById('mobile-drawer');
    this.drawerNavButtons = document.querySelectorAll('.drawer-nav-btn');
    this.bottomNavButtons = document.querySelectorAll('.bottom-nav-btn');
    this.modalTabButtons = document.querySelectorAll('.modal-tab-btn');

    // Values in screens
    this.startBestScore = document.getElementById('start-best-score');
    this.pauseCurrentScore = document.getElementById('pause-current-score');
    this.pauseTimer = document.getElementById('pause-timer');
    this.finalScoreVal = document.getElementById('final-score-val');
    this.finalBestScoreVal = document.getElementById('final-best-score-val');
    this.newHighScoreBanner = document.getElementById('new-high-score-banner');
    this.gameOverReason = document.getElementById('game-over-reason');
    this.statFruits = document.getElementById('stat-fruits');
    this.statGolden = document.getElementById('stat-golden');
    this.statBombs = document.getElementById('stat-bombs');
    this.statMaxCombo = document.getElementById('stat-max-combo');
    this.statAccuracy = document.getElementById('stat-accuracy');
    this.statRankTier = document.getElementById('stat-rank-tier');

    // Leaderboard & Achievements Containers
    this.leaderboardTbody = document.getElementById('leaderboard-tbody');
    this.achievementsList = document.getElementById('achievements-list');
    this.achievementsUnlockedCount = document.getElementById('achievements-unlocked-count');
    this.achievementsTotalCount = document.getElementById('achievements-total-count');

    this.hudBest.textContent = this.bestScore;
    this.startBestScore.textContent = this.bestScore;
  }

  /* --- Audio State Synchronization --- */
  initAudioState() {
    const isMasterMuted = Storage.getMasterMuted();
    const isSfxMuted = Storage.getSfxMuted();
    const isBgmMuted = Storage.getBgmMuted();

    this.sound.setMasterMuted(isMasterMuted);
    this.sound.setSfxMuted(isSfxMuted);
    this.sound.setBgmMuted(isBgmMuted);

    this.updateSoundButtonsUI();
  }

  updateSoundButtonsUI() {
    const isMasterMuted = this.sound.isMasterMuted;
    const hudIcon = this.btnSoundToggleHud.querySelector('.sound-icon');
    if (hudIcon) hudIcon.textContent = isMasterMuted ? '🔇' : '🔊';
    if (this.btnSoundToggleMobile) {
      const mobIcon = this.btnSoundToggleMobile.querySelector('.sound-icon');
      if (mobIcon) mobIcon.textContent = isMasterMuted ? '🔇' : '🔊';
    }

    // Settings SFX Toggle
    if (this.btnToggleSfx) {
      const sfxActive = !this.sound.isSfxMuted;
      this.btnToggleSfx.classList.toggle('active', sfxActive);
      this.btnToggleSfx.setAttribute('aria-pressed', sfxActive ? 'true' : 'false');
      const text = this.btnToggleSfx.querySelector('.toggle-text');
      if (text) text.textContent = sfxActive ? 'ON' : 'OFF';
    }

    // Settings BGM Toggle
    if (this.btnToggleBgm) {
      const bgmActive = !this.sound.isBgmMuted;
      this.btnToggleBgm.classList.toggle('active', bgmActive);
      this.btnToggleBgm.setAttribute('aria-pressed', bgmActive ? 'true' : 'false');
      const text = this.btnToggleBgm.querySelector('.toggle-text');
      if (text) text.textContent = bgmActive ? 'ON' : 'OFF';
    }
  }

  toggleMasterSound() {
    this.sound.ensureContext();
    const newMuted = !this.sound.isMasterMuted;
    this.sound.setMasterMuted(newMuted);
    Storage.saveMasterMuted(newMuted);
    this.updateSoundButtonsUI();
    if (!newMuted) {
      this.sound.playClick();
      if (this.state === 'PLAYING') {
        this.sound.startBGM();
      }
    }
  }

  toggleSfx() {
    this.sound.ensureContext();
    const newMuted = !this.sound.isSfxMuted;
    this.sound.setSfxMuted(newMuted);
    Storage.saveSfxMuted(newMuted);
    this.updateSoundButtonsUI();
    if (!newMuted) this.sound.playClick();
  }

  toggleBgm() {
    this.sound.ensureContext();
    const newMuted = !this.sound.isBgmMuted;
    this.sound.setBgmMuted(newMuted);
    Storage.saveBgmMuted(newMuted);
    this.updateSoundButtonsUI();
    if (!newMuted) {
      this.sound.playClick();
      if (this.state === 'PLAYING') {
        this.sound.startBGM();
      }
    } else {
      this.sound.stopBGM();
    }
  }

  /* --- Theming System --- */
  applyTheme(theme) {
    this.currentTheme = theme;
    Storage.saveTheme(theme);
    document.documentElement.setAttribute('data-theme', theme);

    if (this.themeButtons) {
      this.themeButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.themeVal === theme);
      });
    }
  }

  /* --- Accessibility Systems (Module 5) --- */
  applyHighContrast(enabled) {
    this.isHighContrast = enabled;
    Storage.saveHighContrast(enabled);
    document.documentElement.setAttribute('data-high-contrast', enabled ? 'true' : 'false');

    if (this.btnToggleContrast) {
      this.btnToggleContrast.classList.toggle('active', enabled);
      this.btnToggleContrast.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      const text = this.btnToggleContrast.querySelector('.toggle-text');
      if (text) text.textContent = enabled ? 'ON' : 'OFF';
    }
  }

  toggleHighContrast() {
    this.sound.ensureContext();
    const next = !this.isHighContrast;
    this.applyHighContrast(next);
    this.sound.playClick();
    this.announceScreenReader(`High contrast mode ${next ? 'enabled' : 'disabled'}.`);
  }

  applyReducedMotion(enabled) {
    this.isReducedMotion = enabled;
    Storage.saveReducedMotion(enabled);
    document.documentElement.setAttribute('data-reduced-motion', enabled ? 'true' : 'false');

    if (this.btnToggleMotion) {
      this.btnToggleMotion.classList.toggle('active', enabled);
      this.btnToggleMotion.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      const text = this.btnToggleMotion.querySelector('.toggle-text');
      if (text) text.textContent = enabled ? 'ON' : 'OFF';
    }
  }

  toggleReducedMotion() {
    this.sound.ensureContext();
    const next = !this.isReducedMotion;
    this.applyReducedMotion(next);
    this.sound.playClick();
    this.announceScreenReader(`Reduced motion ${next ? 'enabled' : 'disabled'}.`);
  }

  applyTextSize(size) {
    this.textSize = size;
    Storage.saveTextSize(size);
    document.documentElement.setAttribute('data-text-size', size);

    if (this.textSizeButtons) {
      this.textSizeButtons.forEach(btn => {
        const isActive = btn.dataset.textSizeVal === size;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
      });
    }
  }

  /* --- Module 6: Haptic Feedback System --- */
  applyHaptics(enabled) {
    this.hapticsEnabled = enabled;
    Storage.saveHaptics(enabled);
    if (this.btnToggleHaptics) {
      this.btnToggleHaptics.classList.toggle('active', enabled);
      this.btnToggleHaptics.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      const text = this.btnToggleHaptics.querySelector('.toggle-text');
      if (text) text.textContent = enabled ? 'ON' : 'OFF';
    }
  }

  toggleHaptics() {
    this.sound.ensureContext();
    const next = !this.hapticsEnabled;
    this.applyHaptics(next);
    this.sound.playClick();
    if (next) this.triggerHaptic(18);
    this.announceScreenReader(`Haptic vibration ${next ? 'enabled' : 'disabled'}.`);
  }

  triggerHaptic(pattern) {
    if (!this.hapticsEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (e) {}
    }
  }

  setGameStateClass(state) {
    if (!this.gameContainer) return;
    this.gameContainer.classList.remove('state-START', 'state-PLAYING', 'state-PAUSED', 'state-GAMEOVER');
    this.gameContainer.classList.add(`state-${state}`);
  }

  /* --- Module 6: Responsive Layout Simulator --- */
  initSimulator() {
    if (!this.viewportStage || !this.gameContainer) return;
    this.applySimulatorMode(this.simMode);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.layoutSimulatorFrame();
        this.resize();
      });
      this.resizeObserver.observe(this.viewportStage);
    }
  }

  applySimulatorMode(mode) {
    this.simMode = mode;
    const presets = {
      'auto': { w: null, h: null, label: 'Auto (Native)' },
      'desktop': { w: 1366, h: 768, label: 'Desktop (1366 × 768)' },
      'tablet': { w: 768, h: 1024, label: 'Tablet Portrait (768 × 1024)' },
      'tablet-landscape': { w: 1024, h: 768, label: 'Tablet Landscape (1024 × 768)' },
      'mobile-portrait': { w: 390, h: 844, label: 'Mobile Portrait (390 × 844)' },
      'mobile-landscape': { w: 844, h: 390, label: 'Mobile Landscape (844 × 390)' }
    };

    const spec = presets[mode] || presets.auto;
    this.gameContainer.setAttribute('data-viewport', mode);

    if (this.simDimensions) {
      this.simDimensions.textContent = spec.label;
    }

    if (this.simButtons) {
      this.simButtons.forEach(btn => {
        const presetTarget = btn.dataset.sim;
        const isMatch = presetTarget === mode ||
          (presetTarget === 'tablet' && mode === 'tablet-landscape') ||
          (presetTarget === 'mobile-portrait' && mode === 'mobile-landscape');
        btn.classList.toggle('active', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
    }

    if (mode === 'auto') {
      this.viewportStage.classList.add('sim-auto');
      this.viewportStage.classList.remove('sim-active');
      this.deviceFrame.style.width = '';
      this.deviceFrame.style.height = '';
      this.deviceFrame.style.transform = '';
      this.gameContainer.style.width = '';
      this.gameContainer.style.height = '';
    } else {
      this.viewportStage.classList.remove('sim-auto');
      this.viewportStage.classList.add('sim-active');
      this.deviceFrame.style.width = `${spec.w}px`;
      this.deviceFrame.style.height = `${spec.h}px`;
      this.gameContainer.style.width = `${spec.w}px`;
      this.gameContainer.style.height = `${spec.h}px`;
      this.layoutSimulatorFrame(spec.w, spec.h);
    }

    this.resize();
    this.announceScreenReader(`Viewport mode: ${spec.label}`);
  }

  layoutSimulatorFrame(forcedW = null, forcedH = null) {
    if (this.simMode === 'auto' || !this.viewportStage || !this.deviceFrame) return;
    const w = forcedW || parseInt(this.deviceFrame.style.width, 10) || 390;
    const h = forcedH || parseInt(this.deviceFrame.style.height, 10) || 844;
    const pad = 28;
    const availW = Math.max(200, this.viewportStage.clientWidth - pad);
    const availH = Math.max(200, this.viewportStage.clientHeight - pad);
    const scale = Math.min(1, availW / w, availH / h);
    this.deviceFrame.style.transform = scale < 1 ? `scale(${scale.toFixed(4)})` : 'none';
  }

  flipSimulatorOrientation() {
    const flipMap = {
      'auto': 'mobile-landscape',
      'desktop': 'tablet',
      'tablet': 'tablet-landscape',
      'tablet-landscape': 'tablet',
      'mobile-portrait': 'mobile-landscape',
      'mobile-landscape': 'mobile-portrait'
    };
    const nextMode = flipMap[this.simMode] || 'mobile-portrait';
    this.applySimulatorMode(nextMode);
  }

  toggleSimulatorBar(show) {
    if (!this.simulatorToolbar || !this.btnSimExpand) return;
    if (show) {
      this.simulatorToolbar.classList.remove('hidden');
      this.simulatorToolbar.classList.add('force-open');
      this.btnSimExpand.classList.add('hidden');
    } else {
      this.simulatorToolbar.classList.add('hidden');
      this.simulatorToolbar.classList.remove('force-open');
      this.btnSimExpand.classList.remove('hidden');
    }
    requestAnimationFrame(() => {
      this.layoutSimulatorFrame();
      this.resize();
    });
  }

  /* --- Module 6: Mobile Drawer, Bottom Nav & Modal Tabs --- */
  openDrawer() {
    if (!this.mobileDrawer || !this.drawerBackdrop) return;
    this.mobileDrawer.classList.remove('hidden');
    this.drawerBackdrop.classList.remove('hidden');
    if (this.btnHamburger) this.btnHamburger.setAttribute('aria-expanded', 'true');
    this.announceScreenReader('Navigation menu opened.');
  }

  closeDrawer() {
    if (!this.mobileDrawer || !this.drawerBackdrop) return;
    this.mobileDrawer.classList.add('hidden');
    this.drawerBackdrop.classList.add('hidden');
    if (this.btnHamburger) this.btnHamburger.setAttribute('aria-expanded', 'false');
  }

  setBottomNavActive(action) {
    if (!this.bottomNavButtons) return;
    this.bottomNavButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.navAction === action);
    });
  }

  switchModalTab(group, targetId) {
    const tabs = document.querySelectorAll(`.modal-tab-btn[data-tab-group="${group}"]`);
    const panels = document.querySelectorAll(`.tab-panel[data-tab-panel-group="${group}"]`);

    tabs.forEach(tab => {
      const isMatch = tab.dataset.tabTarget === targetId;
      tab.classList.toggle('active', isMatch);
      tab.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    panels.forEach(panel => {
      const isMatch = panel.id === targetId;
      panel.classList.toggle('active', isMatch);
      panel.classList.toggle('hidden', !isMatch);
    });
  }

  setDifficulty(diff, playSound = true) {
    this.difficulty = diff;
    Storage.saveDifficulty(diff);

    this.diffButtons.forEach(btn => {
      const isActive = btn.dataset.diff === diff;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
    });

    if (this.settingsDiffButtons) {
      this.settingsDiffButtons.forEach(btn => {
        const isActive = btn.dataset.settingsDiff === diff;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
      });
    }

    if (this.hudDiffPill) {
      this.hudDiffPill.textContent = diff.toUpperCase();
      this.hudDiffPill.className = `hud-pill pill-${diff}`;
      this.hudDiffPill.setAttribute('aria-label', `Difficulty: ${diff}`);
    }

    if (playSound) this.sound.playClick();
  }

  resize() {
    this.dpr = window.devicePixelRatio || 1;
    const targetW = (this.gameContainer && this.gameContainer.clientWidth) ? this.gameContainer.clientWidth : window.innerWidth;
    const targetH = (this.gameContainer && this.gameContainer.clientHeight) ? this.gameContainer.clientHeight : window.innerHeight;
    this.width = targetW;
    this.height = targetH;

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Re-clamp ambient fruits smoothly on resize or orientation switch
    if (this.ambientFruits && this.ambientFruits.length > 0) {
      for (const f of this.ambientFruits) {
        f.x = Math.min(Math.max(f.radius, f.x), Math.max(f.radius, this.width - f.radius));
        f.y = Math.min(Math.max(f.radius, f.y), Math.max(f.radius, this.height - f.radius));
      }
    }

    if (this.uxLab && this.uxLab.modalDashboard && !this.uxLab.modalDashboard.classList.contains('hidden')) {
      this.uxLab.renderDashboard();
    }
  }

  announceScreenReader(message) {
    if (this.srAnnouncements) {
      this.srAnnouncements.textContent = message;
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.layoutSimulatorFrame();
      this.resize();
    });

    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.layoutSimulatorFrame();
        this.resize();
      }, 120);
    });

    // Multi-Touch & Pointer Events (Mouse & Touch gestures without scroll/zoom interference)
    const onPointerDown = (e) => {
      this.sound.ensureContext();
      this.isPointerDown = true;
      const pos = this.getPointerPos(e);
      const now = performance.now() / 1000;
      const pt = { x: pos.x, y: pos.y, time: now };
      this.activePointers.set(e.pointerId, {
        trail: [pt],
        comboCounter: 0
      });
      this.pointerTrail = [pt];
      this.comboCounter = 0;
      this.totalSwipes++;
    };

    const onPointerMove = (e) => {
      const entry = this.activePointers.get(e.pointerId);
      if (!entry && !this.isPointerDown && e.pointerType === 'touch') return;
      if (!entry && e.pointerType !== 'mouse') return;

      const pos = this.getPointerPos(e);
      const now = performance.now() / 1000;
      const pt = { x: pos.x, y: pos.y, time: now };

      if (entry) {
        entry.trail.push(pt);
        this.pointerTrail = entry.trail;
      } else {
        // Mouse hover trail when not pressed
        this.pointerTrail.push(pt);
      }

      if (this.state === 'PLAYING') {
        if (entry) {
          this.checkBladeIntersections(entry.trail, entry);
        } else {
          this.checkBladeIntersections(this.pointerTrail, null);
        }
      }
    };

    const onPointerUp = (e) => {
      const entry = this.activePointers.get(e.pointerId);
      if (entry) {
        if (entry.trail.length >= 2) {
          this.fadingTrails.push(entry.trail);
        }
        this.finalizeCombo(entry.comboCounter);
        this.activePointers.delete(e.pointerId);
      } else {
        this.finalizeCombo();
      }
      this.isPointerDown = this.activePointers.size > 0;
    };

    this.canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Prevent browser pull-to-refresh or gesture scroll directly on canvas
    this.canvas.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false });
    this.canvas.addEventListener('touchmove', (e) => { e.preventDefault(); }, { passive: false });

    // Keyboard Shortcuts (Esc or P to toggle pause, Esc closes drawer/open modal dialogs)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.mobileDrawer && !this.mobileDrawer.classList.contains('hidden')) {
          this.closeDrawer();
          this.sound.playClick();
          return;
        }

        const modals = [
          this.modalConfirmReset,
          this.uxLab ? this.uxLab.modalDashboard : null,
          this.uxLab ? this.uxLab.modalFeedback : null,
          this.modalSettings,
          this.modalLeaderboard,
          this.modalAchievements,
          this.modalHowToPlay
        ];
        const openModal = modals.find(m => m && !m.classList.contains('hidden'));
        if (openModal) {
          openModal.classList.add('hidden');
          this.setBottomNavActive('home');
          this.sound.playClick();
          return;
        }

        if (this.state === 'PLAYING') {
          this.pauseGame();
        } else if (this.state === 'PAUSED') {
          this.resumeGame();
        }
      } else if (e.key === 'p' || e.key === 'P') {
        if (this.state === 'PLAYING') {
          this.pauseGame();
        } else if (this.state === 'PAUSED') {
          this.resumeGame();
        }
      }
    });

    // Simulator Toolbar Controls (Week 6 Feature)
    if (this.simButtons) {
      this.simButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          this.sound.playClick();
          this.applySimulatorMode(btn.dataset.sim);
        });
      });
    }
    if (this.btnSimFlip) {
      this.btnSimFlip.addEventListener('click', () => {
        this.sound.playClick();
        this.flipSimulatorOrientation();
      });
    }
    if (this.btnSimCollapse) {
      this.btnSimCollapse.addEventListener('click', () => {
        this.sound.playClick();
        this.toggleSimulatorBar(false);
      });
    }
    if (this.btnSimExpand) {
      this.btnSimExpand.addEventListener('click', () => {
        this.sound.playClick();
        this.toggleSimulatorBar(true);
      });
    }

    // Mobile Hamburger Drawer Controls
    if (this.btnHamburger) {
      this.btnHamburger.addEventListener('click', () => {
        this.sound.playClick();
        this.openDrawer();
      });
    }
    if (this.btnCloseDrawer) {
      this.btnCloseDrawer.addEventListener('click', () => {
        this.sound.playClick();
        this.closeDrawer();
      });
    }
    if (this.drawerBackdrop) {
      this.drawerBackdrop.addEventListener('click', () => {
        this.sound.playClick();
        this.closeDrawer();
      });
    }
    if (this.drawerNavButtons) {
      this.drawerNavButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          const action = btn.dataset.drawerAction;
          this.sound.playClick();
          this.closeDrawer();
          if (action === 'play') {
            this.startGame();
          } else if (action === 'howto') {
            this.modalHowToPlay.classList.remove('hidden');
            if (this.uxLab) this.uxLab.onHowToPlayOpened();
          } else if (action === 'leaderboard') {
            this.renderLeaderboardTable();
            this.modalLeaderboard.classList.remove('hidden');
          } else if (action === 'achievements') {
            this.renderAchievementsModal();
            this.modalAchievements.classList.remove('hidden');
          } else if (action === 'settings') {
            this.modalSettings.classList.remove('hidden');
          } else if (action === 'simulator') {
            const isCurrentlyVisible = this.simulatorToolbar &&
              !this.simulatorToolbar.classList.contains('hidden') &&
              (window.innerWidth >= 768 || this.simulatorToolbar.classList.contains('force-open'));
            this.toggleSimulatorBar(!isCurrentlyVisible);
          } else if (action === 'uxlab') {
            if (this.uxLab) this.uxLab.toggleLabMode(!this.uxLab.active, false);
          }
        });
      });
    }

    // Mobile Thumb-Friendly Bottom Navigation Bar
    if (this.bottomNavButtons) {
      this.bottomNavButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          const action = btn.dataset.navAction;
          this.sound.playClick();
          if (action === 'home') {
            this.modalLeaderboard.classList.add('hidden');
            this.modalSettings.classList.add('hidden');
            this.modalHowToPlay.classList.add('hidden');
            this.modalAchievements.classList.add('hidden');
            this.setBottomNavActive('home');
          } else if (action === 'play') {
            this.modalLeaderboard.classList.add('hidden');
            this.modalSettings.classList.add('hidden');
            this.startGame();
          } else if (action === 'ranks') {
            this.modalSettings.classList.add('hidden');
            this.renderLeaderboardTable();
            this.modalLeaderboard.classList.remove('hidden');
            this.setBottomNavActive('ranks');
          } else if (action === 'settings') {
            this.modalLeaderboard.classList.add('hidden');
            this.modalSettings.classList.remove('hidden');
            this.setBottomNavActive('settings');
          }
        });
      });
    }

    // Modal Tab Switching (Settings & How to Play)
    if (this.modalTabButtons) {
      this.modalTabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          this.sound.playClick();
          this.switchModalTab(btn.dataset.tabGroup, btn.dataset.tabTarget);
        });
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            const groupTabs = Array.from(document.querySelectorAll(`.modal-tab-btn[data-tab-group="${btn.dataset.tabGroup}"]`));
            const idx = groupTabs.indexOf(btn);
            const nextIdx = e.key === 'ArrowRight'
              ? (idx + 1) % groupTabs.length
              : (idx - 1 + groupTabs.length) % groupTabs.length;
            groupTabs[nextIdx].focus();
            this.switchModalTab(groupTabs[nextIdx].dataset.tabGroup, groupTabs[nextIdx].dataset.tabTarget);
          }
        });
      });
    }

    // Start Screen Difficulty buttons
    this.diffButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.setDifficulty(btn.dataset.diff, true);
      });
    });

    // Settings Modal Difficulty buttons
    this.settingsDiffButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.setDifficulty(btn.dataset.settingsDiff, true);
      });
    });

    // Settings Modal Theme buttons
    this.themeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.sound.playClick();
        this.applyTheme(btn.dataset.themeVal);
      });
    });

    // Play & Screen Transitions
    this.btnPlay.addEventListener('click', () => {
      this.sound.playClick();
      this.startGame();
    });

    this.btnHowToPlay.addEventListener('click', () => {
      this.sound.playClick();
      this.modalHowToPlay.classList.remove('hidden');
      if (this.uxLab) this.uxLab.onHowToPlayOpened();
    });

    this.btnCloseInstructions.addEventListener('click', () => {
      this.sound.playClick();
      this.modalHowToPlay.classList.add('hidden');
    });

    this.btnHowToPlayOk.addEventListener('click', () => {
      this.sound.playClick();
      this.modalHowToPlay.classList.add('hidden');
      if (this.state === 'START') {
        this.startGame();
      }
    });

    // Leaderboard Modal
    const showLeaderboard = () => {
      this.sound.playClick();
      this.renderLeaderboardTable();
      this.modalLeaderboard.classList.remove('hidden');
    };
    this.btnLeaderboard.addEventListener('click', showLeaderboard);
    this.btnLeaderboardOver.addEventListener('click', showLeaderboard);
    this.btnCloseLeaderboard.addEventListener('click', () => {
      this.sound.playClick();
      this.modalLeaderboard.classList.add('hidden');
      this.setBottomNavActive('home');
    });
    this.btnCloseLeaderboardBtn.addEventListener('click', () => {
      this.sound.playClick();
      this.modalLeaderboard.classList.add('hidden');
      this.setBottomNavActive('home');
    });

    // Achievements Modal
    this.btnAchievements.addEventListener('click', () => {
      this.sound.playClick();
      this.renderAchievementsModal();
      this.modalAchievements.classList.remove('hidden');
    });
    this.btnCloseAchievements.addEventListener('click', () => {
      this.sound.playClick();
      this.modalAchievements.classList.add('hidden');
      this.setBottomNavActive('home');
    });
    this.btnCloseAchievementsBtn.addEventListener('click', () => {
      this.sound.playClick();
      this.modalAchievements.classList.add('hidden');
      this.setBottomNavActive('home');
    });

    // Settings Modal Open/Close
    const openSettings = () => {
      this.sound.playClick();
      this.modalSettings.classList.remove('hidden');
    };
    this.btnSettings.addEventListener('click', openSettings);
    if (this.btnSettingsPause) this.btnSettingsPause.addEventListener('click', openSettings);
    
    this.btnCloseSettings.addEventListener('click', () => {
      this.sound.playClick();
      this.modalSettings.classList.add('hidden');
      this.setBottomNavActive('home');
    });
    this.btnCloseSettingsBtn.addEventListener('click', () => {
      this.sound.playClick();
      this.modalSettings.classList.add('hidden');
      this.setBottomNavActive('home');
    });

    // Reset High Score Trigger & Confirmation Dialog
    this.btnResetScoreTrigger.addEventListener('click', () => {
      this.sound.playClick();
      this.modalConfirmReset.classList.remove('hidden');
    });

    this.btnConfirmResetNo.addEventListener('click', () => {
      this.sound.playClick();
      this.modalConfirmReset.classList.add('hidden');
    });

    this.btnConfirmResetYes.addEventListener('click', () => {
      Storage.resetBestScoreAndLeaderboard();
      this.bestScore = 0;
      this.hudBest.textContent = '0';
      this.startBestScore.textContent = '0';
      this.renderLeaderboardTable();
      this.sound.playClick();
      this.modalConfirmReset.classList.add('hidden');
      this.showAchievementToast("Data Reset Complete", "🔄");
    });

    // Sound & Haptics Toggles
    this.btnSoundToggleHud.addEventListener('click', () => this.toggleMasterSound());
    if (this.btnSoundToggleMobile) this.btnSoundToggleMobile.addEventListener('click', () => this.toggleMasterSound());
    if (this.btnToggleSfx) this.btnToggleSfx.addEventListener('click', () => this.toggleSfx());
    if (this.btnToggleBgm) this.btnToggleBgm.addEventListener('click', () => this.toggleBgm());
    if (this.btnToggleHaptics) this.btnToggleHaptics.addEventListener('click', () => this.toggleHaptics());

    // Accessibility Toggles (Module 5 Part 5)
    if (this.btnToggleContrast) {
      this.btnToggleContrast.addEventListener('click', () => this.toggleHighContrast());
    }
    if (this.btnToggleMotion) {
      this.btnToggleMotion.addEventListener('click', () => this.toggleReducedMotion());
    }
    if (this.textSizeButtons) {
      this.textSizeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          this.sound.playClick();
          this.applyTextSize(btn.dataset.textSizeVal);
          this.announceScreenReader(`Text size set to ${btn.dataset.textSizeVal}.`);
        });
      });
    }

    // Pause Controls
    this.btnPause.addEventListener('click', () => {
      this.sound.playClick();
      this.pauseGame();
    });

    this.btnResume.addEventListener('click', () => {
      this.sound.playClick();
      this.resumeGame();
    });

    this.btnRestartPause.addEventListener('click', () => {
      this.sound.playClick();
      this.screenPause.classList.add('hidden');
      this.screenPause.classList.remove('active');
      this.startGame(true);
    });

    this.btnHomePause.addEventListener('click', () => {
      this.sound.playClick();
      this.screenPause.classList.add('hidden');
      this.screenPause.classList.remove('active');
      this.goToHome();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.sound.playClick();
      this.screenGameOver.classList.add('hidden');
      this.screenGameOver.classList.remove('active');
      this.startGame(true);
    });

    this.btnHomeOver.addEventListener('click', () => {
      this.sound.playClick();
      this.screenGameOver.classList.add('hidden');
      this.screenGameOver.classList.remove('active');
      this.goToHome();
    });
  }

  getPointerPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? this.width / rect.width : 1;
    const scaleY = rect.height > 0 ? this.height / rect.height : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  /* --- Ambient Floating Fruits on Start Menu --- */
  initAmbientFruits() {
    this.ambientFruits = [];
    for (let i = 0; i < 7; i++) {
      const typeKey = STANDARD_FRUIT_KEYS[i % STANDARD_FRUIT_KEYS.length];
      const fDef = FRUIT_TYPES[typeKey];
      this.ambientFruits.push({
        type: typeKey,
        radius: fDef.radius * 1.1,
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 35,
        vy: (Math.random() - 0.5) * 35,
        angle: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.8
      });
    }
  }

  updateAmbientFruits(dt) {
    for (const f of this.ambientFruits) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.angle += f.vRot * dt;

      if (f.x < f.radius) { f.x = f.radius; f.vx *= -1; }
      if (f.x > this.width - f.radius) { f.x = this.width - f.radius; f.vx *= -1; }
      if (f.y < f.radius) { f.y = f.radius; f.vy *= -1; }
      if (f.y > this.height - f.radius) { f.y = this.height - f.radius; f.vy *= -1; }
    }
  }

  /* --- Achievements Dispatcher --- */
  checkAndAwardAchievement(id) {
    const isNew = Storage.unlockAchievement(id);
    if (isNew) {
      const def = ACHIEVEMENTS_DEF.find(a => a.id === id);
      if (def) {
        this.showAchievementToast(def.name, def.icon);
        this.sound.playAchievement();
        this.announceScreenReader(`Achievement unlocked: ${def.name}`);
      }
    }
  }

  showAchievementToast(name, icon = '🏆') {
    this.toastName.textContent = name;
    document.getElementById('toast-icon').textContent = icon;
    this.achievementToast.classList.remove('hidden');

    setTimeout(() => {
      this.achievementToast.classList.add('hidden');
    }, 3200);
  }

  renderAchievementsModal() {
    const unlocked = Storage.getAchievements();
    const count = Object.keys(unlocked).length;
    this.achievementsUnlockedCount.textContent = count;
    this.achievementsTotalCount.textContent = ACHIEVEMENTS_DEF.length;

    this.achievementsList.innerHTML = ACHIEVEMENTS_DEF.map(item => {
      const isUnlocked = !!unlocked[item.id];
      return `
        <div class="achievement-card ${isUnlocked ? 'unlocked' : 'locked'}">
          <div class="ach-icon-box" aria-hidden="true">${item.icon}</div>
          <div class="ach-details">
            <div class="ach-name">${item.name}</div>
            <div class="ach-desc">${item.desc}</div>
          </div>
          <div class="ach-status-badge ${isUnlocked ? 'badge-unlocked' : 'badge-locked'}">
            ${isUnlocked ? 'UNLOCKED' : 'LOCKED'}
          </div>
        </div>
      `;
    }).join('');
  }

  renderLeaderboardTable() {
    const list = Storage.getLeaderboard();
    if (!list || list.length === 0) {
      this.leaderboardTbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 20px; color: var(--color-dim);">No games recorded yet. Slice fruits to make the board!</td></tr>`;
      return;
    }

    this.leaderboardTbody.innerHTML = list.map((item, idx) => {
      let rankBadge = `${idx + 1}`;
      if (idx === 0) rankBadge = '🥇';
      else if (idx === 1) rankBadge = '🥈';
      else if (idx === 2) rankBadge = '🥉';

      return `
        <tr>
          <td class="${idx === 0 ? 'rank-gold' : idx === 1 ? 'rank-silver' : idx === 2 ? 'rank-bronze' : ''}">${rankBadge}</td>
          <td class="score-cell">${item.score}</td>
          <td><span class="hud-pill pill-${(item.diff || 'medium').toLowerCase()}">${item.diff}</span></td>
          <td>${item.fruits}</td>
          <td>${item.date}</td>
        </tr>
      `;
    }).join('');
  }

  /* --- Game Flow Control --- */

  startGame(isRestart = false) {
    this.sound.ensureContext();
    this.state = 'PLAYING';
    this.setGameStateClass('PLAYING');
    this.closeDrawer();
    if (this.uxLab) this.uxLab.onGameStarted(isRestart);

    this.score = 0;
    this.timeLeft = 60.0;
    this.lives = 3;
    this.fruitsSliced = 0;
    this.goldenFruitsSliced = 0;
    this.bombsHit = 0;
    this.totalSwipes = 0;
    this.successfulSwipes = 0;
    this.maxCombo = 0;

    this.fruits = [];
    this.halves = [];
    this.bombs = [];
    this.particles.clear();
    this.floatingTexts.clear();
    this.pointerTrail = [];
    this.activePointers.clear();
    this.fadingTrails = [];

    // Difficulty params
    if (this.difficulty === 'easy') {
      this.spawnInterval = 1.9;
    } else if (this.difficulty === 'hard') {
      this.spawnInterval = 1.15;
    } else {
      this.spawnInterval = 1.5;
    }
    this.spawnTimer = 0.4;

    this.updateHUD();
    this.hud.classList.remove('hidden');
    this.timerCard.classList.remove('timer-warning');

    this.screenStart.classList.remove('active');
    this.screenStart.classList.add('hidden');
    this.screenPause.classList.add('hidden');
    this.screenGameOver.classList.add('hidden');

    this.sound.startBGM();
    this.announceScreenReader("Game started. 60 seconds on the clock!");
  }

  pauseGame() {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    this.setGameStateClass('PAUSED');

    this.pauseCurrentScore.textContent = this.score;
    this.pauseTimer.textContent = `${Math.ceil(this.timeLeft)}s`;

    this.screenPause.classList.remove('hidden');
    this.screenPause.classList.add('active');
    this.sound.stopBGM();
    this.announceScreenReader("Game paused.");
  }

  resumeGame() {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    this.setGameStateClass('PLAYING');

    this.screenPause.classList.add('hidden');
    this.screenPause.classList.remove('active');
    this.sound.startBGM();
    this.announceScreenReader("Game resumed.");
  }

  goToHome() {
    this.state = 'START';
    this.setGameStateClass('START');
    this.setBottomNavActive('home');
    this.sound.stopBGM();
    this.hud.classList.add('hidden');
    this.screenStart.classList.remove('hidden');
    this.screenStart.classList.add('active');
    this.startBestScore.textContent = this.bestScore;
    this.initAmbientFruits();
    if (this.uxLab) this.uxLab.onReturnHome();
    this.announceScreenReader("Main menu.");
  }

  endGame(reason = "Time has run out!") {
    if (this.state === 'GAMEOVER') return;
    this.state = 'GAMEOVER';
    this.setGameStateClass('GAMEOVER');
    this.sound.stopBGM();
    if (this.uxLab) this.uxLab.onGameEnded(this.lives, this.fruitsSliced);

    // Check End-Game Achievements
    if (this.bombsHit === 0 && this.score >= 200) {
      this.checkAndAwardAchievement('untouchable');
    }
    if (this.fruitsSliced >= 40) {
      this.checkAndAwardAchievement('fruit_frenzy');
    }
    if (this.score >= 600) {
      this.checkAndAwardAchievement('master_ninja');
    }

    // High Score Persistence
    const isNewHigh = Storage.saveBestScore(this.score);
    if (isNewHigh) {
      this.bestScore = this.score;
      this.hudBest.textContent = this.bestScore;
      this.startBestScore.textContent = this.bestScore;
      this.newHighScoreBanner.classList.remove('hidden');
      this.particles.createConfetti(this.width, this.height);
      this.sound.playHighScore();
      this.announceScreenReader(`Game Over! New High Score: ${this.score}!`);
    } else {
      this.newHighScoreBanner.classList.add('hidden');
      this.sound.playGameOver();
      this.announceScreenReader(`Game Over! Final Score: ${this.score}.`);
    }

    // Add entry to Leaderboard
    Storage.addLeaderboardEntry(
      this.score, 
      this.difficulty.charAt(0).toUpperCase() + this.difficulty.slice(1), 
      this.fruitsSliced
    );

    // Populate Game Over Statistics
    this.gameOverReason.textContent = reason;
    this.finalScoreVal.textContent = this.score;
    this.finalBestScoreVal.textContent = this.bestScore;
    this.statFruits.textContent = this.fruitsSliced;
    this.statGolden.textContent = this.goldenFruitsSliced;
    this.statBombs.textContent = this.bombsHit;
    this.statMaxCombo.textContent = `${this.maxCombo}x`;

    const accuracy = this.totalSwipes > 0 
      ? Math.min(100, Math.round((this.successfulSwipes / this.totalSwipes) * 100))
      : 100;
    this.statAccuracy.textContent = `${accuracy}%`;

    // Ninja Rank Calculation
    let rankTier = 'Novice';
    if (this.score >= 800) rankTier = 'Grandmaster 👑';
    else if (this.score >= 500) rankTier = 'Ninja Master ⚔️';
    else if (this.score >= 300) rankTier = 'Samurai 🥷';
    else if (this.score >= 150) rankTier = 'Apprentice 🗡️';
    this.statRankTier.textContent = rankTier;

    this.hud.classList.add('hidden');
    this.screenGameOver.classList.remove('hidden');
    this.screenGameOver.classList.add('active');
  }

  /* --- Spawning Mechanics with Dynamic Difficulty --- */

  updateSpawning(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnWave();

      const progress = 1 - (this.timeLeft / 60);
      let baseInterval = 1.5;
      if (this.difficulty === 'easy') baseInterval = 1.9;
      else if (this.difficulty === 'hard') baseInterval = 1.15;

      this.spawnInterval = baseInterval - progress * (baseInterval * 0.45);
      this.spawnTimer = Math.max(0.65, this.spawnInterval);
    }
  }

  spawnWave() {
    let count = 2 + Math.floor(Math.random() * 2);
    let bombChance = 0.25;

    if (this.difficulty === 'easy') {
      count = 1 + Math.floor(Math.random() * 2);
      bombChance = 0.15;
    } else if (this.difficulty === 'hard') {
      count = 2 + Math.floor(Math.random() * 3);
      bombChance = 0.36;
    }

    const hasBomb = Math.random() < bombChance;
    const hasGolden = Math.random() < 0.08;
    let bombSpawned = false;
    let goldenSpawned = false;

    for (let i = 0; i < count; i++) {
      const delay = i * 0.12;
      setTimeout(() => {
        if (this.state !== 'PLAYING') return;

        if (hasGolden && !goldenSpawned && Math.random() < 0.45) {
          this.spawnGoldenFruit();
          goldenSpawned = true;
        } else if (hasBomb && !bombSpawned && Math.random() < 0.5) {
          this.spawnBomb();
          bombSpawned = true;
        } else {
          this.spawnFruit();
        }
      }, delay * 1000);
    }
  }

  spawnFruit() {
    const typeKey = STANDARD_FRUIT_KEYS[Math.floor(Math.random() * STANDARD_FRUIT_KEYS.length)];
    const def = FRUIT_TYPES[typeKey];

    const minX = this.width * 0.12;
    const maxX = this.width * 0.88;
    const x = minX + Math.random() * (maxX - minX);
    const y = this.height + def.radius + 10;

    const targetX = this.width * 0.25 + Math.random() * (this.width * 0.5);
    const dx = targetX - x;
    const vx = dx * (0.8 + Math.random() * 0.4);

    const apexY = this.height * (0.22 + Math.random() * 0.35);
    const launchHeight = y - apexY;
    const vy = -Math.sqrt(2 * this.gravity * launchHeight);

    this.fruits.push({
      type: typeKey,
      name: def.name,
      radius: def.radius,
      points: def.points,
      x,
      y,
      vx,
      vy,
      angle: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 4.5,
      isSliced: false
    });
  }

  spawnGoldenFruit() {
    const def = FRUIT_TYPES.golden_fruit;
    const x = this.width * 0.2 + Math.random() * (this.width * 0.6);
    const y = this.height + 40;

    const targetX = this.width * 0.3 + Math.random() * (this.width * 0.4);
    const dx = targetX - x;
    const vx = dx * (0.7 + Math.random() * 0.3);

    const apexY = this.height * 0.24;
    const launchHeight = y - apexY;
    const vy = -Math.sqrt(2 * this.gravity * launchHeight);

    this.fruits.push({
      type: 'golden_fruit',
      name: 'Golden Dragon Fruit',
      radius: def.radius,
      points: def.points,
      x,
      y,
      vx,
      vy,
      angle: 0,
      vRot: 2.5,
      isSliced: false
    });
  }

  spawnBomb() {
    const minX = this.width * 0.15;
    const maxX = this.width * 0.85;
    const x = minX + Math.random() * (maxX - minX);
    const y = this.height + 40;

    const targetX = this.width * 0.3 + Math.random() * (this.width * 0.4);
    const dx = targetX - x;
    const vx = dx * (0.7 + Math.random() * 0.3);

    const apexY = this.height * (0.3 + Math.random() * 0.28);
    const launchHeight = y - apexY;
    const vy = -Math.sqrt(2 * this.gravity * launchHeight);

    this.bombs.push({
      radius: 36,
      x,
      y,
      vx,
      vy,
      angle: 0,
      vRot: (Math.random() - 0.5) * 3
    });
  }

  /* --- Physics & Object Movement --- */

  updatePhysics(dt) {
    for (let i = this.fruits.length - 1; i >= 0; i--) {
      const f = this.fruits[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += this.gravity * dt;
      f.angle += f.vRot * dt;

      if (f.y > this.height + f.radius * 2 && f.vy > 0) {
        this.fruits.splice(i, 1);
        if (!f.isSliced && this.uxLab) {
          this.uxLab.onMissedFruit();
        }
      }
    }

    for (let i = this.halves.length - 1; i >= 0; i--) {
      const h = this.halves[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += this.gravity * 1.15 * dt;
      h.angle += h.vRot * dt;

      if (h.y > this.height + h.radius * 2 && h.vy > 0) {
        this.halves.splice(i, 1);
      }
    }

    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += this.gravity * dt;
      b.angle += b.vRot * dt;

      if (b.y > this.height + b.radius * 2 && b.vy > 0) {
        this.bombs.splice(i, 1);
      }
    }

    this.particles.update(dt, this.gravity);
    this.floatingTexts.update(dt);

    if (this.screenShakeTime > 0) {
      this.screenShakeTime -= dt;
      if (this.screenShakeTime <= 0) {
        this.screenShakeIntensity = 0;
      }
    }

    const now = performance.now() / 1000;
    this.pointerTrail = this.pointerTrail.filter(pt => now - pt.time <= this.trailMaxTime);

    this.activePointers.forEach((entry) => {
      entry.trail = entry.trail.filter(pt => now - pt.time <= this.trailMaxTime);
    });

    for (let i = this.fadingTrails.length - 1; i >= 0; i--) {
      this.fadingTrails[i] = this.fadingTrails[i].filter(pt => now - pt.time <= this.trailMaxTime);
      if (this.fadingTrails[i].length < 2) {
        this.fadingTrails.splice(i, 1);
      }
    }
  }

  /* --- Slicing & Collision Detection --- */

  checkBladeIntersections(trail = this.pointerTrail, pointerEntry = null) {
    if (!trail || trail.length < 2) return;

    const p1 = trail[trail.length - 2];
    const p2 = trail[trail.length - 1];

    for (let i = this.fruits.length - 1; i >= 0; i--) {
      const fruit = this.fruits[i];
      if (fruit.isSliced) continue;

      if (this.lineIntersectsCircle(p1.x, p1.y, p2.x, p2.y, fruit.x, fruit.y, fruit.radius)) {
        this.sliceFruit(fruit, i, p1, p2, pointerEntry);
      }
    }

    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const bomb = this.bombs[i];
      if (this.lineIntersectsCircle(p1.x, p1.y, p2.x, p2.y, bomb.x, bomb.y, bomb.radius)) {
        this.sliceBomb(bomb, i);
      }
    }
  }

  lineIntersectsCircle(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;

    if (lenSq === 0) {
      const distSq = (cx - x1) * (cx - x1) + (cy - y1) * (cy - y1);
      return distSq <= r * r;
    }

    let t = ((cx - x1) * dx + (cy - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));

    const projX = x1 + t * dx;
    const projY = y1 + t * dy;

    const distSq = (cx - projX) * (cx - projX) + (cy - projY) * (cy - projY);
    return distSq <= r * r;
  }

  sliceFruit(fruit, index, p1, p2, pointerEntry = null) {
    fruit.isSliced = true;
    this.fruits.splice(index, 1);
    this.fruitsSliced++;
    this.successfulSwipes++;

    // Check First Blood Achievement
    this.checkAndAwardAchievement('first_blood');

    // Slice Angle & Separation
    const sliceAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    const perpAngle = sliceAngle + Math.PI / 2;
    const sepSpeed = 170 + Math.random() * 80;

    this.halves.push({
      type: fruit.type,
      radius: fruit.radius,
      x: fruit.x - Math.cos(perpAngle) * 8,
      y: fruit.y - Math.sin(perpAngle) * 8,
      vx: fruit.vx - Math.cos(perpAngle) * sepSpeed,
      vy: fruit.vy - Math.sin(perpAngle) * sepSpeed,
      angle: sliceAngle,
      vRot: -3.5 - Math.random() * 2,
      side: 1
    });

    this.halves.push({
      type: fruit.type,
      radius: fruit.radius,
      x: fruit.x + Math.cos(perpAngle) * 8,
      y: fruit.y + Math.sin(perpAngle) * 8,
      vx: fruit.vx + Math.cos(perpAngle) * sepSpeed,
      vy: fruit.vy + Math.sin(perpAngle) * sepSpeed,
      angle: sliceAngle,
      vRot: 3.5 + Math.random() * 2,
      side: -1
    });

    this.score += fruit.points;
    const isGolden = fruit.type === 'golden_fruit';

    if (isGolden) {
      this.goldenFruitsSliced++;
      this.checkAndAwardAchievement('golden_touch');
      this.floatingTexts.add(fruit.x, fruit.y, '+100 🌟 GOLDEN!', '#ffd700', 36);
      this.sound.playGoldenSlice();
      this.triggerHaptic([20, 30, 30]);
      this.particles.createConfetti(this.width, this.height);
      this.triggerAnnouncer('GOLDEN FRUIT! +100 🌟');
    } else {
      this.floatingTexts.add(fruit.x, fruit.y, `+${fruit.points}`, '#ffd32a', 28);
      this.sound.playSlice();
      this.triggerHaptic(15);
    }

    // Trigger score pop micro-interaction in HUD
    this.triggerScorePop();

    const def = FRUIT_TYPES[fruit.type];
    this.particles.createJuiceExplosion(fruit.x, fruit.y, def.juiceColors, isGolden ? 36 : 24);

    if (pointerEntry) {
      pointerEntry.comboCounter++;
      if (pointerEntry.comboCounter > this.maxCombo) {
        this.maxCombo = pointerEntry.comboCounter;
      }
      if (pointerEntry.comboCounter >= 3) {
        this.checkAndAwardAchievement('combo_ninja');
      }
    } else {
      this.comboCounter++;
      if (this.comboCounter > this.maxCombo) {
        this.maxCombo = this.comboCounter;
      }
      if (this.comboCounter >= 3) {
        this.checkAndAwardAchievement('combo_ninja');
      }
    }

    if (this.uxLab) {
      this.uxLab.onFruitSliced(this.score, this.fruitsSliced, this.timeLeft, this.lives);
    }

    this.updateHUD();
  }

  triggerScorePop() {
    if (!this.hudScore) return;
    this.hudScore.classList.remove('hud-score-pop');
    void this.hudScore.offsetWidth; // Trigger reflow
    this.hudScore.classList.add('hud-score-pop');
  }

  finalizeCombo(comboOverride = null) {
    const count = comboOverride !== null ? comboOverride : this.comboCounter;
    if (count >= 2) {
      const bonus = count * 10;
      this.score += bonus;
      this.triggerScorePop();

      let msg = `COMBO x${count}!`;
      if (count >= 4) msg = `AMAZING x${count}! 🔥`;
      if (count >= 5) msg = `UNBELIEVABLE x${count}! 💥`;

      this.triggerAnnouncer(`${msg} (+${bonus})`);
      this.sound.playCombo(count);
      this.triggerHaptic([15, 25, 25]);
      this.announceScreenReader(`Combo bonus: ${count} fruits! +${bonus} points.`);
      this.updateHUD();
    }
    this.comboCounter = 0;
  }

  triggerAnnouncer(text) {
    const banner = document.createElement('div');
    banner.className = 'combo-banner';
    banner.textContent = text;
    this.announcerOverlay.appendChild(banner);

    setTimeout(() => {
      if (banner.parentElement) {
        banner.parentElement.removeChild(banner);
      }
    }, 1300);
  }

  sliceBomb(bomb, index) {
    this.bombs.splice(index, 1);
    this.bombsHit++;

    const isReduced = this.isReducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isReduced) {
      this.screenShakeTime = 0.55;
      this.screenShakeIntensity = 18;
      this.triggerScreenFlash();
    }

    this.sound.playBombExplosion();
    this.triggerHaptic([80, 40, 120]);
    this.particles.createBombExplosion(bomb.x, bomb.y);
    this.floatingTexts.add(bomb.x, bomb.y, 'BOMB HIT! -1 ❤️', '#ff4757', 32);

    this.lives--;
    if (this.uxLab) this.uxLab.onBombHit();
    this.updateHUD();
    this.announceScreenReader("Bomb hit! One life lost.");

    if (this.lives <= 0) {
      setTimeout(() => {
        this.endGame("All 3 lives were lost to bombs!");
      }, 500);
    }
  }

  triggerScreenFlash() {
    const flash = document.createElement('div');
    flash.className = 'flash-red';
    (this.gameContainer || document.body).appendChild(flash);
    setTimeout(() => {
      if (flash.parentElement) flash.parentElement.removeChild(flash);
    }, 450);
  }

  /* --- HUD & UI Updates --- */

  updateHUD() {
    this.hudScore.textContent = this.score;
    this.hudBest.textContent = Math.max(this.score, this.bestScore);
    this.hudTimer.textContent = Math.ceil(this.timeLeft);

    this.hudLives.forEach((heart, idx) => {
      if (idx < this.lives) {
        heart.classList.add('active');
        heart.classList.remove('lost');
      } else {
        heart.classList.remove('active');
        heart.classList.add('lost');
      }
    });

    if (this.livesSrText) {
      this.livesSrText.textContent = `${this.lives} of 3 lives remaining`;
    }

    if (this.timeLeft <= 10 && this.state === 'PLAYING') {
      this.timerCard.classList.add('timer-warning');
    } else {
      this.timerCard.classList.remove('timer-warning');
    }
  }

  /* --- Main Rendering Routine --- */

  render() {
    this.ctx.save();

    const isReduced = this.isReducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.screenShakeTime > 0 && !isReduced) {
      const ox = (Math.random() - 0.5) * this.screenShakeIntensity;
      const oy = (Math.random() - 0.5) * this.screenShakeIntensity;
      this.ctx.translate(ox, oy);
    }

    this.ctx.clearRect(0, 0, this.width, this.height);

    this.particles.drawSplatters(this.ctx);

    if (this.state === 'START') {
      for (const af of this.ambientFruits) {
        FruitRenderer.drawFruit(this.ctx, af);
      }
    }

    if (this.state === 'PLAYING' || this.state === 'PAUSED') {
      for (const fruit of this.fruits) {
        FruitRenderer.drawFruit(this.ctx, fruit);
      }
      for (const half of this.halves) {
        FruitRenderer.drawFruitHalf(this.ctx, half);
      }
      for (const bomb of this.bombs) {
        FruitRenderer.drawBomb(this.ctx, bomb);
      }
    }

    this.particles.drawParticles(this.ctx);
    this.drawBladeTrail();
    this.floatingTexts.draw(this.ctx);

    this.ctx.restore();
  }

  // Smooth glowing Katana blade trail (supports multi-touch & hover)
  drawBladeTrail() {
    const now = performance.now() / 1000;

    // Collect all trails cleanly without duplicating active pointer trail
    this.activePointers.forEach((entry) => {
      this.drawSingleTrail(entry.trail, now, true);
    });

    for (const trail of this.fadingTrails) {
      this.drawSingleTrail(trail, now, false);
    }

    if (this.activePointers.size === 0 && this.pointerTrail.length >= 2) {
      this.drawSingleTrail(this.pointerTrail, now, this.isPointerDown);
    }
  }

  drawSingleTrail(trail, now, showTip) {
    if (!trail || trail.length < 2) return;

    this.ctx.save();
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    // 1. Neon Outer Aura
    for (let i = 1; i < trail.length; i++) {
      const p1 = trail[i - 1];
      const p2 = trail[i];
      const age = now - p2.time;
      const progress = 1 - (age / this.trailMaxTime);
      if (progress <= 0) continue;

      this.ctx.beginPath();
      this.ctx.moveTo(p1.x, p1.y);
      this.ctx.lineTo(p2.x, p2.y);
      this.ctx.lineWidth = 14 * progress;
      this.ctx.strokeStyle = `rgba(0, 210, 211, ${0.45 * progress})`;
      this.ctx.stroke();
    }

    // 2. Bright Sharp Inner Blade
    for (let i = 1; i < trail.length; i++) {
      const p1 = trail[i - 1];
      const p2 = trail[i];
      const age = now - p2.time;
      const progress = 1 - (age / this.trailMaxTime);
      if (progress <= 0) continue;

      this.ctx.beginPath();
      this.ctx.moveTo(p1.x, p1.y);
      this.ctx.lineTo(p2.x, p2.y);
      this.ctx.lineWidth = 5 * progress;
      this.ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * progress})`;
      this.ctx.stroke();
    }

    // Tip spark
    const tip = trail[trail.length - 1];
    if (tip && showTip) {
      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.arc(tip.x, tip.y, 4.5, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }

  /* --- Game Loop with Delta Time --- */

  loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    let dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    if (dt > 0.1) dt = 0.1;

    if (this.state === 'START') {
      this.updateAmbientFruits(dt);
      this.updatePhysics(dt);
    } else if (this.state === 'PLAYING') {
      const prevSeconds = Math.ceil(this.timeLeft);
      this.timeLeft -= dt;
      const currSeconds = Math.ceil(this.timeLeft);

      if (this.timeLeft <= 10 && currSeconds !== prevSeconds && currSeconds > 0) {
        this.sound.playTimerTick();
      }

      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.updateHUD();
        this.endGame("Time's up! Great slicing frenzy!");
      } else {
        this.updateHUD();
        this.updateSpawning(dt);
        this.updatePhysics(dt);
      }
    } else if (this.state === 'GAMEOVER') {
      this.updatePhysics(dt);
    }

    this.render();
    if (this.uxLab) this.uxLab.updateLiveTimer(timestamp);
    requestAnimationFrame((t) => this.loop(t));
  }
}

/* ==========================================================================
   9. APPLICATION BOOTSTRAP
   ========================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  window.fruitSlicerGame = new FruitSlicerGame();
});
