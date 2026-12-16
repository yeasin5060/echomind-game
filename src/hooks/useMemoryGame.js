import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';

// Musical scale for tile tones (Pentatonic Major across 3+ octaves for up to 5x5 = 25 tiles)
const TILE_FREQUENCIES = [
  261.63, 293.66, 329.63, 392.00, 440.00,
  523.25, 587.33, 659.25, 783.99, 880.00,
  1046.50, 1174.66, 1318.51, 1567.98, 1760.00,
  2093.00, 2349.32, 2637.02, 3135.96, 3520.00,
  391.99, 493.88, 554.37, 739.99, 987.77
];

export const SOUND_STYLES = {
  crystal: { id: 'crystal', name: 'Crystal', wave: 'triangle' },
  ambient: { id: 'ambient', name: 'Ambient', wave: 'sine' },
  retro: { id: 'retro', name: '8-Bit Retro', wave: 'square' }
};

export const ACHIEVEMENTS = [
  { id: 'first_echo', title: 'First Sync', desc: 'Complete your first round' },
  { id: 'streak_5', title: 'Flow State', desc: 'Reach a 5x hit streak' },
  { id: 'streak_15', title: 'Unstoppable', desc: 'Reach a 15x hit streak' },
  { id: 'level_5', title: 'Memory Surge', desc: 'Reach Level 5 in any mode' },
  { id: 'reverse_pro', title: 'Backward Mind', desc: 'Reach Level 4 in Reverse' },
  { id: 'grid_5x5', title: 'Grandmaster Board', desc: 'Clear a round on 5x5 grid' },
  { id: 'speed_3', title: 'Lightning Recall', desc: '3 Speed Bonuses in one run' },
  { id: 'score_5k', title: 'Neural Elite', desc: 'Score 5,000+ in one game' },
  { id: 'blitz_pro', title: 'Blitz Reflex', desc: 'Reach Level 4 in Blitz' },
  { id: 'daily_hero', title: 'Daily Challenger', desc: 'Clear a Daily Challenge round' }
];

export const GAME_MODES = ['sequence', 'reverse', 'matrix', 'match', 'blitz'];

export const THEMES = {
  studio: {
    id: 'studio',
    name: 'Executive Slate',
    primary: '#38bdf8',
    secondary: '#818cf8',
    accent: '#f59e0b',
    glow: 'rgba(56, 189, 248, 0.42)',
    cardBg: 'rgba(30, 41, 59, 0.78)',
    gridBg: 'rgba(21, 31, 48, 0.72)',
    modalBg: 'rgba(23, 33, 52, 0.97)',
    backdropBg: 'rgba(15, 23, 42, 0.82)',
    bgGradient:
      'radial-gradient(ellipse at 15% 10%, rgba(56, 189, 248, 0.28) 0%, transparent 48%), radial-gradient(ellipse at 85% 85%, rgba(99, 102, 241, 0.28) 0%, transparent 50%), linear-gradient(155deg, #24324d 0%, #172238 52%, #0f172a 100%)'
  },
  ocean: {
    id: 'ocean',
    name: 'Sapphire Teal',
    primary: '#06b6d4',
    secondary: '#38bdf8',
    accent: '#f59e0b',
    glow: 'rgba(6, 182, 212, 0.45)',
    cardBg: 'rgba(10, 42, 66, 0.72)',
    gridBg: 'rgba(7, 31, 51, 0.62)',
    modalBg: 'rgba(8, 35, 56, 0.96)',
    backdropBg: 'rgba(4, 20, 34, 0.84)',
    bgGradient:
      'radial-gradient(ellipse at 18% 12%, rgba(14, 165, 233, 0.36) 0%, transparent 52%), radial-gradient(ellipse at 84% 86%, rgba(20, 184, 166, 0.32) 0%, transparent 54%), linear-gradient(155deg, #0d3b56 0%, #072338 50%, #041423 100%)'
  },
  aurora: {
    id: 'aurora',
    name: 'Cosmic Aurora',
    primary: '#34d399',
    secondary: '#818cf8',
    accent: '#f472b6',
    glow: 'rgba(52, 211, 153, 0.42)',
    cardBg: 'rgba(11, 39, 48, 0.72)',
    gridBg: 'rgba(8, 29, 38, 0.62)',
    modalBg: 'rgba(9, 32, 42, 0.96)',
    backdropBg: 'rgba(4, 15, 22, 0.85)',
    bgGradient:
      'radial-gradient(ellipse at 20% 15%, rgba(16, 185, 129, 0.34) 0%, transparent 52%), radial-gradient(ellipse at 85% 80%, rgba(99, 102, 241, 0.3) 0%, transparent 52%), linear-gradient(155deg, #0f363c 0%, #081e2b 55%, #040e18 100%)'
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Midnight Nebula',
    primary: '#a78bfa',
    secondary: '#22d3ee',
    accent: '#fb7185',
    glow: 'rgba(167, 139, 250, 0.45)',
    cardBg: 'rgba(22, 18, 52, 0.72)',
    gridBg: 'rgba(16, 13, 40, 0.62)',
    modalBg: 'rgba(20, 16, 48, 0.96)',
    backdropBg: 'rgba(8, 6, 22, 0.85)',
    bgGradient:
      'radial-gradient(ellipse at 16% 12%, rgba(124, 58, 237, 0.38) 0%, transparent 50%), radial-gradient(ellipse at 86% 85%, rgba(6, 182, 212, 0.3) 0%, transparent 52%), linear-gradient(155deg, #1f174a 0%, #10102e 55%, #070718 100%)'
  },
  synthwave: {
    id: 'synthwave',
    name: 'Sunset Synth',
    primary: '#fbbf24',
    secondary: '#f472b6',
    accent: '#a78bfa',
    glow: 'rgba(251, 191, 36, 0.42)',
    cardBg: 'rgba(42, 17, 48, 0.72)',
    gridBg: 'rgba(30, 12, 36, 0.62)',
    modalBg: 'rgba(36, 14, 42, 0.96)',
    backdropBg: 'rgba(14, 5, 20, 0.85)',
    bgGradient:
      'radial-gradient(ellipse at 18% 14%, rgba(236, 72, 153, 0.34) 0%, transparent 50%), radial-gradient(ellipse at 84% 84%, rgba(245, 158, 11, 0.28) 0%, transparent 52%), linear-gradient(155deg, #35163d 0%, #1d0c2b 55%, #0c0416 100%)'
  },
  matrix: {
    id: 'matrix',
    name: 'Emerald Cyber',
    primary: '#4ade80',
    secondary: '#2dd4bf',
    accent: '#a3e635',
    glow: 'rgba(74, 222, 128, 0.42)',
    cardBg: 'rgba(9, 40, 26, 0.72)',
    gridBg: 'rgba(6, 29, 19, 0.62)',
    modalBg: 'rgba(8, 34, 22, 0.96)',
    backdropBg: 'rgba(3, 14, 9, 0.85)',
    bgGradient:
      'radial-gradient(ellipse at 18% 15%, rgba(34, 197, 94, 0.32) 0%, transparent 50%), radial-gradient(ellipse at 82% 85%, rgba(20, 184, 166, 0.28) 0%, transparent 52%), linear-gradient(155deg, #0d3622 0%, #061f15 55%, #020d0a 100%)'
  },
  crimson: {
    id: 'crimson',
    name: 'Velvet Crimson',
    primary: '#fb7185',
    secondary: '#fb923c',
    accent: '#c084fc',
    glow: 'rgba(251, 113, 133, 0.42)',
    cardBg: 'rgba(46, 16, 33, 0.72)',
    gridBg: 'rgba(33, 11, 24, 0.62)',
    modalBg: 'rgba(40, 14, 29, 0.96)',
    backdropBg: 'rgba(15, 4, 12, 0.85)',
    bgGradient:
      'radial-gradient(ellipse at 20% 14%, rgba(244, 63, 94, 0.35) 0%, transparent 50%), radial-gradient(ellipse at 84% 84%, rgba(168, 85, 247, 0.28) 0%, transparent 52%), linear-gradient(155deg, #3c152b 0%, #210b1c 55%, #0c040c 100%)'
  }
};

export const NEURAL_RANKS = [
  { name: 'Novice Spark', minScore: 0, color: '#94a3b8' },
  { name: 'Synapse Seeker', minScore: 1500, color: '#06b6d4' },
  { name: 'Echo Architect', minScore: 5000, color: '#8b5cf6' },
  { name: 'Quantum Weaver', minScore: 15000, color: '#10b981' },
  { name: 'Hyper Savant', minScore: 40000, color: '#f59e0b' }
];

const DEFAULT_CAREER = {
  gamesPlayed: 0,
  totalRounds: 0,
  totalScore: 0,
  bestStreak: 0,
  dailyStreak: 0,
  dailyLastDate: null,
  dailyBestDate: null,
  dailyBestScore: 0,
  unlockedAchievements: [],
  recentRuns: [],
  bestLevels: {
    sequence: 0,
    reverse: 0,
    matrix: 0,
    match: 0,
    blitz: 0
  }
};

// Deterministic seeded PRNG for Daily Challenge mode
function createSeededRng(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function next() {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getTodayDateStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadHighScores() {
  const scores = {};
  GAME_MODES.forEach((m) => {
    const saved = localStorage.getItem(`echomind_highscore_${m}`);
    scores[m] = saved ? parseInt(saved, 10) || 0 : 0;
  });
  return scores;
}

function loadCareer() {
  try {
    const raw = localStorage.getItem('echomind_career_v1');
    if (!raw) return DEFAULT_CAREER;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CAREER,
      ...parsed,
      bestLevels: {
        ...DEFAULT_CAREER.bestLevels,
        ...(parsed.bestLevels || {})
      }
    };
  } catch {
    return DEFAULT_CAREER;
  }
}

export function getNeuralRank(totalScore) {
  let current = NEURAL_RANKS[0];
  let next = NEURAL_RANKS[1] || null;
  for (let i = 0; i < NEURAL_RANKS.length; i++) {
    if (totalScore >= NEURAL_RANKS[i].minScore) {
      current = NEURAL_RANKS[i];
      next = NEURAL_RANKS[i + 1] || null;
    }
  }
  return { current, next };
}

export function useMemoryGame() {
  // Game Configuration State
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('echomind_mode');
    return GAME_MODES.includes(saved) ? saved : 'sequence';
  });
  const [gridSize, setGridSize] = useState(() => {
    const saved = parseInt(localStorage.getItem('echomind_grid') || '3', 10);
    return [3, 4, 5].includes(saved) ? saved : 3;
  });
  const [difficulty, setDifficulty] = useState(() => {
    const saved = localStorage.getItem('echomind_difficulty');
    return ['relaxed', 'standard', 'hyper'].includes(saved) ? saved : 'standard';
  });
  const [dailyMode, setDailyMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('echomind_sound') !== 'false');
  const [soundVolume, setSoundVolume] = useState(() => {
    const saved = parseFloat(localStorage.getItem('echomind_volume') || '0.85');
    return Number.isFinite(saved) ? Math.min(1, Math.max(0.1, saved)) : 0.85;
  });
  const [showKeyHints, setShowKeyHints] = useState(() => localStorage.getItem('echomind_key_hints') !== 'false');
  const [soundStyle, setSoundStyle] = useState(() => {
    const saved = localStorage.getItem('echomind_sound_style');
    return saved && SOUND_STYLES[saved] ? saved : 'crystal';
  });
  const [themeKey, setThemeKey] = useState(() => {
    const saved = localStorage.getItem('echomind_theme_v3');
    return saved && THEMES[saved] ? saved : 'studio';
  });
  const [themeToast, setThemeToast] = useState(null);
  const [achievementToast, setAchievementToast] = useState(null);

  // Game Loop State
  // Statuses: 'idle' | 'countdown' | 'demonstrating' | 'userTurn' | 'roundSuccess' | 'gameOver' | 'paused'
  const [status, setStatus] = useState('idle');
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [highScores, setHighScores] = useState(loadHighScores);
  const [career, setCareer] = useState(loadCareer);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [hintAvailable, setHintAvailable] = useState(true);
  const [mistakeFlash, setMistakeFlash] = useState(false);
  const [scorePopup, setScorePopup] = useState(null);

  // Active highlighted tile(s)
  const [activeTiles, setActiveTiles] = useState([]);
  const [playerInputSequence, setPlayerInputSequence] = useState([]);
  const [targetSequence, setTargetSequence] = useState([]);

  // Matrix pattern mode specific
  const [matrixTargets, setMatrixTargets] = useState(() => new Set());
  const [matrixFound, setMatrixFound] = useState(() => new Set());
  const [matrixMistakes, setMatrixMistakes] = useState(() => new Set());

  // Match mode specific (pairs)
  const [cards, setCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);

  // Blitz mode specific (reflex targets & red decoys)
  const [blitzDecoyTile, setBlitzDecoyTile] = useState(null);
  const [blitzProgress, setBlitzProgress] = useState({ done: 0, total: 0 });
  const [blitzStepInfo, setBlitzStepInfo] = useState({ key: 0, windowMs: 1000 });

  // Session stats tracking
  const [stats, setStats] = useState({
    totalClicks: 0,
    correctClicks: 0,
    maxStreak: 0,
    roundsCompleted: 0,
    totalResponseMs: 0
  });

  const highScore = highScores[mode] || 0;
  const multiplier = useMemo(() => {
    if (streak >= 12) return 4;
    if (streak >= 7) return 3;
    if (streak >= 3) return 2;
    return 1;
  }, [streak]);

  const difficultyBonus = useMemo(() => {
    if (difficulty === 'hyper') return 2;
    if (difficulty === 'standard') return 1.25;
    return 1;
  }, [difficulty]);

  const gridBonus = useMemo(() => {
    if (gridSize === 5) return 1.5;
    if (gridSize === 4) return 1.25;
    return 1;
  }, [gridSize]);

  const dailyBonus = dailyMode ? 1.3 : 1;

  const totalTiles = gridSize * gridSize;

  // Refs for audio, timers, and latest state
  const audioCtxRef = useRef(null);
  const timersRef = useRef({ timeouts: new Set(), intervals: new Set() });
  const tileFlashTimerRef = useRef(null);
  const blitzStepTimerRef = useRef(null);
  const themeToastTimerRef = useRef(null);
  const achievementToastTimerRef = useRef(null);
  const popupTimerRef = useRef(null);
  const scoreRef = useRef(0);
  const levelRef = useRef(1);
  const streakRef = useRef(0);
  const maxStreakRef = useRef(0);
  const livesRef = useRef(3);
  const speedBonusCountRef = useRef(0);
  const seqInputRef = useRef([]);
  const userTurnStartRef = useRef(0);
  const pausedAtRef = useRef(0);
  const clicksRef = useRef({ total: 0, correct: 0 });
  const blitzRoundRef = useRef({
    done: 0,
    total: 0,
    activeIndex: null,
    isDecoy: false,
    resolved: true,
    consecutiveDecoys: 0,
    rng: Math.random
  });
  const startNextBlitzRef = useRef(null);
  const spawnNextBlitzRef = useRef(null);
  const unlockedRef = useRef(new Set(career.unlockedAchievements || []));

  useEffect(() => {
    unlockedRef.current = new Set(career.unlockedAchievements || []);
  }, [career.unlockedAchievements]);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);

  const clearAllTimers = useCallback(() => {
    timersRef.current.timeouts.forEach((id) => clearTimeout(id));
    timersRef.current.timeouts.clear();
    timersRef.current.intervals.forEach((id) => clearInterval(id));
    timersRef.current.intervals.clear();
    if (tileFlashTimerRef.current) {
      clearTimeout(tileFlashTimerRef.current);
      tileFlashTimerRef.current = null;
    }
    if (blitzStepTimerRef.current) {
      clearTimeout(blitzStepTimerRef.current);
      blitzStepTimerRef.current = null;
    }
  }, []);

  const scheduleTimeout = useCallback((fn, delay) => {
    const id = setTimeout(() => {
      timersRef.current.timeouts.delete(id);
      fn();
    }, delay);
    timersRef.current.timeouts.add(id);
    return id;
  }, []);

  const scheduleInterval = useCallback((fn, delay) => {
    const id = setInterval(fn, delay);
    timersRef.current.intervals.add(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (themeToastTimerRef.current) clearTimeout(themeToastTimerRef.current);
      if (achievementToastTimerRef.current) clearTimeout(achievementToastTimerRef.current);
      if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
    };
  }, [clearAllTimers]);

  // Persist settings in localStorage
  useEffect(() => {
    localStorage.setItem('echomind_sound', soundEnabled.toString());
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('echomind_sound_style', soundStyle);
  }, [soundStyle]);

  useEffect(() => {
    localStorage.setItem('echomind_volume', soundVolume.toString());
  }, [soundVolume]);

  useEffect(() => {
    localStorage.setItem('echomind_key_hints', showKeyHints.toString());
  }, [showKeyHints]);

  useEffect(() => {
    localStorage.setItem('echomind_theme_v3', themeKey);
  }, [themeKey]);

  useEffect(() => {
    localStorage.setItem('echomind_mode', mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem('echomind_grid', gridSize.toString());
  }, [gridSize]);

  useEffect(() => {
    localStorage.setItem('echomind_difficulty', difficulty);
  }, [difficulty]);

  // Haptic helper (safe no-op on desktop)
  const triggerHaptic = useCallback((pattern) => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration errors
    }
  }, []);

  // Flash screen shake briefly on mistake
  const triggerMistakeFlash = useCallback(() => {
    setMistakeFlash(true);
    triggerHaptic([35, 40, 35]);
    scheduleTimeout(() => setMistakeFlash(false), 450);
  }, [scheduleTimeout, triggerHaptic]);

  // AudioContext initialization
  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playTone = useCallback((frequency, duration = 0.28, type = 'sine') => {
    if (!soundEnabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      const peakGain = Math.max(0.02, 0.26 * soundVolume);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(peakGain, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio autoplay policy fallback
    }
  }, [soundEnabled, soundVolume, getAudioContext]);

  const playTileTone = useCallback((tileIndex) => {
    const freq = TILE_FREQUENCIES[tileIndex % TILE_FREQUENCIES.length] || 440;
    const style = SOUND_STYLES[soundStyle] || SOUND_STYLES.crystal;
    if (style.id === 'retro') {
      playTone(freq, 0.18, 'square');
    } else if (style.id === 'ambient') {
      playTone(freq, 0.42, 'sine');
      playTone(freq * 1.5, 0.25, 'sine');
    } else {
      playTone(freq, 0.3, 'triangle');
    }
  }, [playTone, soundStyle]);

  const playSuccessSound = useCallback(() => {
    if (!soundEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      scheduleTimeout(() => {
        playTone(freq, 0.2, 'sine');
      }, idx * 70);
    });
  }, [soundEnabled, playTone, scheduleTimeout]);

  const playErrorSound = useCallback(() => {
    if (!soundEnabled) return;
    playTone(130.81, 0.4, 'sawtooth');
    scheduleTimeout(() => playTone(123.47, 0.32, 'sawtooth'), 80);
  }, [soundEnabled, playTone, scheduleTimeout]);

  const playGameOverSound = useCallback(() => {
    if (!soundEnabled) return;
    const chords = [392, 349.23, 311.13, 261.63];
    chords.forEach((freq, idx) => {
      scheduleTimeout(() => playTone(freq, 0.35, 'triangle'), idx * 115);
    });
  }, [soundEnabled, playTone, scheduleTimeout]);

  const triggerConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#8b5cf6', '#06b6d4', '#ec4899', '#10b981', '#f59e0b']
      });
    } catch {
      // Ignore confetti errors in headless environments
    }
  }, []);

  // Score & career persistence helpers
  const awardPoints = useCallback((points, isSpeedBonus = false) => {
    const nextScore = scoreRef.current + points;
    scoreRef.current = nextScore;
    setScore(nextScore);

    if (popupTimerRef.current) {
      clearTimeout(popupTimerRef.current);
    }
    const popupId = Date.now() + Math.random();
    setScorePopup({ id: popupId, points, isSpeedBonus });
    popupTimerRef.current = setTimeout(() => {
      setScorePopup((cur) => (cur && cur.id === popupId ? null : cur));
      popupTimerRef.current = null;
    }, 950);

    setHighScores((prev) => {
      if (nextScore <= (prev[mode] || 0)) return prev;
      localStorage.setItem(`echomind_highscore_${mode}`, nextScore.toString());
      return { ...prev, [mode]: nextScore };
    });
  }, [mode]);

  const showAchievementToast = useCallback((ach) => {
    if (achievementToastTimerRef.current) clearTimeout(achievementToastTimerRef.current);
    setAchievementToast(ach);
    playTone(880, 0.14, 'sine');
    scheduleTimeout(() => playTone(1174.66, 0.22, 'sine'), 90);
    achievementToastTimerRef.current = setTimeout(() => {
      setAchievementToast(null);
      achievementToastTimerRef.current = null;
    }, 2800);
  }, [playTone, scheduleTimeout]);

  const checkAchievements = useCallback((ctx) => {
    const unlocked = unlockedRef.current;
    const newlyUnlocked = [];

    const tryUnlock = (id, cond) => {
      if (cond && !unlocked.has(id)) {
        unlocked.add(id);
        const found = ACHIEVEMENTS.find((a) => a.id === id);
        if (found) newlyUnlocked.push(found);
      }
    };

    tryUnlock('first_echo', ctx.roundCleared);
    tryUnlock('streak_5', (ctx.streak || 0) >= 5);
    tryUnlock('streak_15', (ctx.streak || 0) >= 15);
    tryUnlock('level_5', (ctx.level || 0) >= 5);
    tryUnlock('reverse_pro', ctx.mode === 'reverse' && (ctx.level || 0) >= 4);
    tryUnlock('grid_5x5', ctx.roundCleared && ctx.gridSize === 5);
    tryUnlock('speed_3', speedBonusCountRef.current >= 3);
    tryUnlock('score_5k', (ctx.score || 0) >= 5000);
    tryUnlock('blitz_pro', ctx.mode === 'blitz' && (ctx.level || 0) >= 4);
    tryUnlock('daily_hero', ctx.roundCleared && Boolean(ctx.daily));

    if (newlyUnlocked.length > 0) {
      const nextList = Array.from(unlocked);
      setCareer((prev) => {
        const updated = { ...prev, unlockedAchievements: nextList };
        localStorage.setItem('echomind_career_v1', JSON.stringify(updated));
        return updated;
      });
      showAchievementToast(newlyUnlocked[0]);
    }
  }, [showAchievementToast]);

  const recordRoundInCareer = useCallback((clearedLevel) => {
    const today = getTodayDateStr();
    const yesterday = getYesterdayDateStr();
    setCareer((prev) => {
      let nextDaily = prev.dailyStreak || 0;
      if (prev.dailyLastDate !== today) {
        nextDaily = prev.dailyLastDate === yesterday ? nextDaily + 1 : 1;
      }
      const updated = {
        ...prev,
        totalRounds: prev.totalRounds + 1,
        dailyStreak: nextDaily,
        dailyLastDate: today,
        bestLevels: {
          ...prev.bestLevels,
          [mode]: Math.max(prev.bestLevels[mode] || 0, clearedLevel)
        }
      };
      localStorage.setItem('echomind_career_v1', JSON.stringify(updated));
      return updated;
    });
  }, [mode]);

  const finalizeGameInCareer = useCallback((finalScore, maxRunStreak, reachedLevel) => {
    const today = getTodayDateStr();
    const yesterday = getYesterdayDateStr();
    const acc = clicksRef.current.total > 0
      ? Math.round((clicksRef.current.correct / clicksRef.current.total) * 100)
      : 100;
    const runEntry = {
      id: Date.now(),
      mode,
      gridSize,
      difficulty,
      daily: dailyMode,
      score: finalScore,
      level: reachedLevel,
      accuracy: acc,
      maxStreak: maxRunStreak
    };
    setCareer((prev) => {
      let nextDaily = prev.dailyStreak || 0;
      if (prev.dailyLastDate !== today) {
        nextDaily = prev.dailyLastDate === yesterday ? nextDaily + 1 : 1;
      }
      const updated = {
        ...prev,
        gamesPlayed: prev.gamesPlayed + 1,
        totalScore: prev.totalScore + finalScore,
        bestStreak: Math.max(prev.bestStreak, maxRunStreak),
        dailyStreak: nextDaily,
        dailyLastDate: today,
        dailyBestDate: dailyMode ? today : prev.dailyBestDate,
        dailyBestScore: dailyMode
          ? Math.max(prev.dailyBestDate === today ? (prev.dailyBestScore || 0) : 0, finalScore)
          : (prev.dailyBestDate === today ? (prev.dailyBestScore || 0) : 0),
        recentRuns: [runEntry, ...(prev.recentRuns || [])].slice(0, 8),
        bestLevels: {
          ...prev.bestLevels,
          [mode]: Math.max(prev.bestLevels[mode] || 0, reachedLevel)
        }
      };
      localStorage.setItem('echomind_career_v1', JSON.stringify(updated));
      return updated;
    });
  }, [mode, gridSize, difficulty, dailyMode]);

  const resetCareer = useCallback(() => {
    const zeroScores = {};
    GAME_MODES.forEach((m) => {
      zeroScores[m] = 0;
      localStorage.removeItem(`echomind_highscore_${m}`);
    });
    unlockedRef.current = new Set();
    setHighScores(zeroScores);
    setCareer(DEFAULT_CAREER);
    localStorage.removeItem('echomind_career_v1');
  }, []);

  // Speed calculation based on difficulty and level
  const getPlaybackSpeed = useCallback((currentLevel = levelRef.current) => {
    let base = 540;
    if (difficulty === 'relaxed') base = 690;
    if (difficulty === 'hyper') base = 360;
    return Math.max(150, base - currentLevel * 22);
  }, [difficulty]);

  // Sequence playback helper shared by Sequence & Reverse modes
  const playSequenceAnimation = useCallback((seq, currentLevel) => {
    setStatus('demonstrating');
    setActiveTiles([]);
    seqInputRef.current = [];
    setPlayerInputSequence([]);

    const stepDuration = getPlaybackSpeed(currentLevel);
    const pauseBetween = Math.max(85, stepDuration * 0.34);

    seq.forEach((tileIdx, i) => {
      scheduleTimeout(() => {
        setActiveTiles([tileIdx]);
        playTileTone(tileIdx);

        scheduleTimeout(() => {
          setActiveTiles([]);
        }, stepDuration - pauseBetween);
      }, (i + 1) * stepDuration);
    });

    scheduleTimeout(() => {
      setActiveTiles([]);
      userTurnStartRef.current = Date.now();
      setStatus('userTurn');
    }, (seq.length + 1) * stepDuration + 90);
  }, [getPlaybackSpeed, playTileTone, scheduleTimeout]);

  // Start a new round of Sequence / Reverse mode
  const startSequenceRound = useCallback((nextLevel = 1, currentSeq = []) => {
    setLevel(nextLevel);
    const rng = dailyMode
      ? createSeededRng(`${getTodayDateStr()}-${mode}-${gridSize}-${difficulty}-${nextLevel}`)
      : Math.random;
    const nextTile = Math.floor(rng() * totalTiles);
    const updatedSequence = [...currentSeq, nextTile];
    setTargetSequence(updatedSequence);
    playSequenceAnimation(updatedSequence, nextLevel);
  }, [totalTiles, playSequenceAnimation, dailyMode, mode, gridSize, difficulty]);

  // Start a new round of Matrix Mode
  const startMatrixRound = useCallback((nextLevel = 1) => {
    setLevel(nextLevel);
    setStatus('demonstrating');
    setMatrixFound(new Set());
    setMatrixMistakes(new Set());

    const rng = dailyMode
      ? createSeededRng(`${getTodayDateStr()}-${mode}-${gridSize}-${difficulty}-${nextLevel}`)
      : Math.random;
    const targetCount = Math.min(totalTiles - 2, 2 + Math.floor(nextLevel * 0.7));
    const targetSet = new Set();
    while (targetSet.size < targetCount) {
      targetSet.add(Math.floor(rng() * totalTiles));
    }
    setMatrixTargets(targetSet);
    setActiveTiles(Array.from(targetSet));

    let baseFlash = 1450;
    if (difficulty === 'relaxed') baseFlash = 1850;
    if (difficulty === 'hyper') baseFlash = 1050;
    const flashDuration = Math.max(520, baseFlash - nextLevel * 75);

    scheduleTimeout(() => {
      setActiveTiles([]);
      userTurnStartRef.current = Date.now();
      setStatus('userTurn');
    }, flashDuration);
  }, [totalTiles, difficulty, scheduleTimeout, dailyMode, mode, gridSize]);

  // Start a new round of Match Mode (with grid-aware Memorize Preview)
  const startMatchRound = useCallback((nextLevel = 1) => {
    setLevel(nextLevel);
    setStatus('demonstrating');
    const numPairs = Math.floor(totalTiles / 2);
    const symbols = ['◈', '◉', '▲', '✦', '◆', '❖', '★', '⬡', '✺', '⬢', '✷', '✸'];
    const selectedSymbols = symbols.slice(0, numPairs);
    const deck = [];

    selectedSymbols.forEach((sym, idx) => {
      deck.push({ id: `${nextLevel}-${idx}-a`, value: sym, pairId: idx, isFlipped: true, isMatched: false });
      deck.push({ id: `${nextLevel}-${idx}-b`, value: sym, pairId: idx, isFlipped: true, isMatched: false });
    });

    if (totalTiles % 2 !== 0) {
      deck.push({ id: `${nextLevel}-wild`, value: '⚡', pairId: -1, isFlipped: true, isMatched: true });
    }

    const rng = dailyMode
      ? createSeededRng(`${getTodayDateStr()}-${mode}-${gridSize}-${difficulty}-${nextLevel}`)
      : Math.random;
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    setCards(deck);
    setFlippedCards([]);

    let basePreview = gridSize === 5 ? 3100 : gridSize === 4 ? 2400 : 1600;
    if (difficulty === 'relaxed') {
      basePreview = gridSize === 5 ? 3800 : gridSize === 4 ? 3100 : 2100;
    } else if (difficulty === 'hyper') {
      basePreview = gridSize === 5 ? 2100 : gridSize === 4 ? 1650 : 1100;
    }
    const previewDuration = Math.max(850, basePreview - (nextLevel - 1) * 90);

    scheduleTimeout(() => {
      setCards((prev) =>
        prev.map((c) => (c.pairId === -1 ? c : { ...c, isFlipped: false }))
      );
      userTurnStartRef.current = Date.now();
      setStatus('userTurn');
    }, previewDuration);
  }, [totalTiles, gridSize, difficulty, scheduleTimeout, dailyMode, mode]);

  // Spawn next Blitz reflex target or red decoy trap
  const spawnBlitzStep = useCallback((curLevel) => {
    if (blitzStepTimerRef.current) {
      clearTimeout(blitzStepTimerRef.current);
      blitzStepTimerRef.current = null;
    }
    const state = blitzRoundRef.current;
    const rng = state.rng || Math.random;
    const shouldDecoy = state.consecutiveDecoys < 1 && rng() < 0.25;

    let tileIdx = Math.floor(rng() * totalTiles);
    if (totalTiles > 1 && tileIdx === state.activeIndex) {
      tileIdx = (tileIdx + 1) % totalTiles;
    }

    blitzRoundRef.current = {
      ...state,
      activeIndex: tileIdx,
      isDecoy: shouldDecoy,
      resolved: false,
      consecutiveDecoys: shouldDecoy ? state.consecutiveDecoys + 1 : 0
    };

    if (shouldDecoy) {
      setActiveTiles([]);
      setBlitzDecoyTile(tileIdx);
      playTone(196, 0.12, 'sawtooth');
    } else {
      setBlitzDecoyTile(null);
      setActiveTiles([tileIdx]);
      playTileTone(tileIdx);
    }

    const baseWindow = difficulty === 'relaxed' ? 1450 : difficulty === 'hyper' ? 760 : 1050;
    const windowMs = Math.max(460, baseWindow - (curLevel - 1) * 45);
    setBlitzStepInfo((prev) => ({ key: prev.key + 1, windowMs }));

    blitzStepTimerRef.current = setTimeout(() => {
      blitzStepTimerRef.current = null;
      const cur = blitzRoundRef.current;
      if (cur.resolved) return;

      blitzRoundRef.current = { ...cur, resolved: true, activeIndex: null };
      setActiveTiles([]);
      setBlitzDecoyTile(null);

      if (cur.isDecoy) {
        // Player avoided the decoy trap cleanly!
        scheduleTimeout(() => {
          if (spawnNextBlitzRef.current) spawnNextBlitzRef.current(curLevel);
        }, 220);
      } else {
        // Missed valid target!
        playErrorSound();
        setStreak(0);
        streakRef.current = 0;

        const remainingLives = livesRef.current - 1;
        livesRef.current = remainingLives;
        setLives(remainingLives);

        if (remainingLives <= 0) {
          clearAllTimers();
          setStatus('gameOver');
          playGameOverSound();
          triggerMistakeFlash();
          finalizeGameInCareer(scoreRef.current, maxStreakRef.current, levelRef.current);
        } else {
          triggerMistakeFlash();
          scheduleTimeout(() => {
            if (spawnNextBlitzRef.current) spawnNextBlitzRef.current(curLevel);
          }, 420);
        }
      }
    }, windowMs);
  }, [
    totalTiles,
    difficulty,
    playTone,
    playTileTone,
    scheduleTimeout,
    playErrorSound,
    triggerMistakeFlash,
    clearAllTimers,
    playGameOverSound,
    finalizeGameInCareer
  ]);

  useEffect(() => {
    spawnNextBlitzRef.current = spawnBlitzStep;
  }, [spawnBlitzStep]);

  // Start a new round of Blitz Mode
  const startBlitzRound = useCallback((nextLevel = 1) => {
    setLevel(nextLevel);
    levelRef.current = nextLevel;
    const totalTargets = Math.min(14, 4 + nextLevel);
    const rng = dailyMode
      ? createSeededRng(`${getTodayDateStr()}-${mode}-${gridSize}-${difficulty}-${nextLevel}`)
      : Math.random;

    blitzRoundRef.current = {
      done: 0,
      total: totalTargets,
      activeIndex: null,
      isDecoy: false,
      resolved: true,
      consecutiveDecoys: 0,
      rng
    };
    setBlitzDecoyTile(null);
    setActiveTiles([]);
    setBlitzProgress({ done: 0, total: totalTargets });
    userTurnStartRef.current = Date.now();
    setStatus('userTurn');

    scheduleTimeout(() => {
      spawnBlitzStep(nextLevel);
    }, 320);
  }, [dailyMode, mode, gridSize, difficulty, scheduleTimeout, spawnBlitzStep]);

  useEffect(() => {
    startNextBlitzRef.current = startBlitzRound;
  }, [startBlitzRound]);

  // Start or restart a game
  const startGame = useCallback(() => {
    clearAllTimers();
    getAudioContext();
    scoreRef.current = 0;
    levelRef.current = 1;
    streakRef.current = 0;
    maxStreakRef.current = 0;
    livesRef.current = 3;
    speedBonusCountRef.current = 0;
    seqInputRef.current = [];
    userTurnStartRef.current = 0;
    pausedAtRef.current = 0;
    clicksRef.current = { total: 0, correct: 0 };

    setScore(0);
    setStreak(0);
    setLives(3);
    setLevel(1);
    setHintAvailable(true);
    setMistakeFlash(false);
    setScorePopup(null);
    setActiveTiles([]);
    setBlitzDecoyTile(null);
    setBlitzProgress({ done: 0, total: 0 });
    setPlayerInputSequence([]);
    setTargetSequence([]);
    setMatrixFound(new Set());
    setMatrixMistakes(new Set());
    setFlippedCards([]);
    setStats({
      totalClicks: 0,
      correctClicks: 0,
      maxStreak: 0,
      roundsCompleted: 0,
      totalResponseMs: 0
    });

    setStatus('countdown');
    setCountdown(3);
    playTone(590, 0.12, 'sine');

    let count = 3;
    const intervalId = scheduleInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        playTone(350 + count * 80, 0.12, 'sine');
      } else {
        clearInterval(intervalId);
        timersRef.current.intervals.delete(intervalId);
        setCountdown(0);
        playTone(740, 0.16, 'triangle');

        if (mode === 'sequence' || mode === 'reverse') {
          startSequenceRound(1, []);
        } else if (mode === 'matrix') {
          startMatrixRound(1);
        } else if (mode === 'match') {
          startMatchRound(1);
        } else if (mode === 'blitz') {
          startBlitzRound(1);
        }
      }
    }, 650);
  }, [
    clearAllTimers,
    getAudioContext,
    playTone,
    scheduleInterval,
    mode,
    startSequenceRound,
    startMatrixRound,
    startMatchRound,
    startBlitzRound
  ]);

  // Replay sequence (hint) for Sequence & Reverse modes
  const replaySequence = useCallback(() => {
    if (status !== 'userTurn') return;
    if (mode !== 'sequence' && mode !== 'reverse') return;
    if (!hintAvailable) return;

    setHintAvailable(false);
    playSequenceAnimation(targetSequence, levelRef.current);
  }, [status, mode, hintAvailable, playSequenceAnimation, targetSequence]);

  // Trigger Game Over cleanly
  const triggerGameOver = useCallback((finalMaxStreak) => {
    clearAllTimers();
    setStatus('gameOver');
    playGameOverSound();
    triggerMistakeFlash();
    finalizeGameInCareer(scoreRef.current, finalMaxStreak, levelRef.current);
  }, [clearAllTimers, playGameOverSound, triggerMistakeFlash, finalizeGameInCareer]);

  // Handle tile click in Sequence or Reverse Mode
  const handleSequenceClick = useCallback((tileIndex) => {
    if (status !== 'userTurn') return;
    if (seqInputRef.current.length >= targetSequence.length) return;

    playTileTone(tileIndex);
    triggerHaptic(12);
    if (tileFlashTimerRef.current) {
      clearTimeout(tileFlashTimerRef.current);
    }
    setActiveTiles([tileIndex]);
    tileFlashTimerRef.current = setTimeout(() => {
      setActiveTiles([]);
      tileFlashTimerRef.current = null;
    }, 190);

    const nextInput = [...seqInputRef.current, tileIndex];
    seqInputRef.current = nextInput;
    setPlayerInputSequence(nextInput);

    const currentIndex = nextInput.length - 1;
    const expectedTile = mode === 'reverse'
      ? targetSequence[targetSequence.length - 1 - currentIndex]
      : targetSequence[currentIndex];
    const isCorrect = expectedTile === tileIndex;

    clicksRef.current.total += 1;
    if (isCorrect) clicksRef.current.correct += 1;

    setStats((prev) => ({
      ...prev,
      totalClicks: prev.totalClicks + 1,
      correctClicks: prev.correctClicks + (isCorrect ? 1 : 0)
    }));

    if (!isCorrect) {
      playErrorSound();
      triggerMistakeFlash();
      setStreak(0);
      streakRef.current = 0;

      if (difficulty === 'relaxed' && lives > 1) {
        const nextLives = lives - 1;
        livesRef.current = nextLives;
        setLives(nextLives);
        seqInputRef.current = [];
        setPlayerInputSequence([]);
        setStatus('demonstrating');
        scheduleTimeout(() => {
          playSequenceAnimation(targetSequence, levelRef.current);
        }, 600);
        return;
      }

      triggerGameOver(maxStreakRef.current);
      return;
    }

    const nextStreak = streakRef.current + 1;
    streakRef.current = nextStreak;
    setStreak(nextStreak);
    maxStreakRef.current = Math.max(maxStreakRef.current, nextStreak);
    setStats((prev) => ({
      ...prev,
      maxStreak: Math.max(prev.maxStreak, nextStreak)
    }));

    if (nextInput.length === targetSequence.length) {
      setStatus('roundSuccess');
      playSuccessSound();

      const elapsedMs = Date.now() - userTurnStartRef.current;
      const parMs = targetSequence.length * 900 + 800;
      const isFast = userTurnStartRef.current > 0 && elapsedMs <= parMs;
      if (isFast) speedBonusCountRef.current += 1;
      const speedFactor = isFast ? 1.25 : 1;

      const modeWeight = mode === 'reverse' ? 135 : 100;
      const pointsEarned = Math.round(
        modeWeight * targetSequence.length * multiplier * difficultyBonus * gridBonus * dailyBonus * speedFactor
      );
      awardPoints(pointsEarned, isFast);
      setStats((prev) => ({
        ...prev,
        roundsCompleted: prev.roundsCompleted + 1,
        totalResponseMs: prev.totalResponseMs + (userTurnStartRef.current > 0 ? Math.max(0, elapsedMs) : 0)
      }));
      recordRoundInCareer(levelRef.current);
      checkAchievements({
        roundCleared: true,
        streak: nextStreak,
        level: levelRef.current,
        mode,
        gridSize,
        daily: dailyMode,
        score: scoreRef.current
      });

      if ((levelRef.current + 1) % 5 === 0) {
        triggerConfetti();
      }

      if ((levelRef.current + 1) % 3 === 0) {
        setHintAvailable(true);
      }

      const currentLvl = levelRef.current;
      scheduleTimeout(() => {
        startSequenceRound(currentLvl + 1, targetSequence);
      }, 850);
    } else {
      checkAchievements({
        roundCleared: false,
        streak: nextStreak,
        level: levelRef.current,
        mode,
        gridSize,
        score: scoreRef.current
      });
    }
  }, [
    status,
    playTileTone,
    triggerHaptic,
    mode,
    targetSequence,
    playErrorSound,
    triggerMistakeFlash,
    difficulty,
    lives,
    scheduleTimeout,
    playSequenceAnimation,
    triggerGameOver,
    playSuccessSound,
    multiplier,
    difficultyBonus,
    gridBonus,
    dailyBonus,
    dailyMode,
    gridSize,
    awardPoints,
    recordRoundInCareer,
    checkAchievements,
    triggerConfetti,
    startSequenceRound
  ]);

  // Handle tile click in Matrix Mode
  const handleMatrixClick = useCallback((tileIndex) => {
    if (status !== 'userTurn') return;
    if (matrixFound.has(tileIndex) || matrixMistakes.has(tileIndex)) return;

    triggerHaptic(12);
    clicksRef.current.total += 1;
    setStats((prev) => ({ ...prev, totalClicks: prev.totalClicks + 1 }));

    if (matrixTargets.has(tileIndex)) {
      clicksRef.current.correct += 1;
      playTileTone(tileIndex);
      const updatedFound = new Set(matrixFound).add(tileIndex);
      setMatrixFound(updatedFound);

      const nextStreak = streakRef.current + 1;
      streakRef.current = nextStreak;
      setStreak(nextStreak);
      maxStreakRef.current = Math.max(maxStreakRef.current, nextStreak);

      setStats((prev) => ({
        ...prev,
        correctClicks: prev.correctClicks + 1,
        maxStreak: Math.max(prev.maxStreak, nextStreak)
      }));

      if (updatedFound.size === matrixTargets.size) {
        setStatus('roundSuccess');
        playSuccessSound();

        const elapsedMs = Date.now() - userTurnStartRef.current;
        const parMs = matrixTargets.size * 950 + 900;
        const isFast = userTurnStartRef.current > 0 && elapsedMs <= parMs;
        if (isFast) speedBonusCountRef.current += 1;
        const clearBonus = isFast ? Math.round(75 * multiplier * difficultyBonus * gridBonus * dailyBonus) : 0;
        const pointsEarned = Math.round(50 * multiplier * difficultyBonus * gridBonus * dailyBonus) + clearBonus;
        awardPoints(pointsEarned, isFast);

        setStats((prev) => ({
          ...prev,
          roundsCompleted: prev.roundsCompleted + 1,
          totalResponseMs: prev.totalResponseMs + (userTurnStartRef.current > 0 ? Math.max(0, elapsedMs) : 0)
        }));
        recordRoundInCareer(levelRef.current);
        checkAchievements({
          roundCleared: true,
          streak: nextStreak,
          level: levelRef.current,
          mode,
          gridSize,
          daily: dailyMode,
          score: scoreRef.current
        });
        if ((levelRef.current + 1) % 4 === 0) triggerConfetti();

        const currentLvl = levelRef.current;
        scheduleTimeout(() => {
          startMatrixRound(currentLvl + 1);
        }, 850);
      } else {
        const pointsEarned = Math.round(50 * multiplier * difficultyBonus * gridBonus * dailyBonus);
        awardPoints(pointsEarned);
        checkAchievements({
          roundCleared: false,
          streak: nextStreak,
          level: levelRef.current,
          mode,
          gridSize,
          score: scoreRef.current
        });
      }
    } else {
      playErrorSound();
      triggerMistakeFlash();
      setMatrixMistakes(new Set(matrixMistakes).add(tileIndex));
      setStreak(0);
      streakRef.current = 0;

      const remainingLives = lives - 1;
      livesRef.current = remainingLives;
      setLives(remainingLives);

      if (remainingLives <= 0) {
        triggerGameOver(maxStreakRef.current);
      }
    }
  }, [
    status,
    matrixFound,
    matrixMistakes,
    triggerHaptic,
    matrixTargets,
    playTileTone,
    multiplier,
    difficultyBonus,
    gridBonus,
    dailyBonus,
    dailyMode,
    gridSize,
    mode,
    awardPoints,
    playSuccessSound,
    recordRoundInCareer,
    checkAchievements,
    triggerConfetti,
    scheduleTimeout,
    startMatrixRound,
    playErrorSound,
    triggerMistakeFlash,
    lives,
    triggerGameOver
  ]);

  // Handle tile click in Match Mode
  const handleMatchCardClick = useCallback((index) => {
    if (status !== 'userTurn') return;
    const card = cards[index];
    if (!card || card.isFlipped || card.isMatched || flippedCards.length >= 2) return;

    playTileTone(index);
    triggerHaptic(12);
    const updatedCards = [...cards];
    updatedCards[index] = { ...card, isFlipped: true };
    setCards(updatedCards);

    const nextFlipped = [...flippedCards, { ...card, index }];
    setFlippedCards(nextFlipped);

    if (nextFlipped.length === 2) {
      clicksRef.current.total += 1;
      setStats((prev) => ({ ...prev, totalClicks: prev.totalClicks + 1 }));
      const [first, second] = nextFlipped;

      if (first.pairId === second.pairId) {
        clicksRef.current.correct += 1;
        scheduleTimeout(() => {
          playSuccessSound();
          setCards((prevCards) =>
            prevCards.map((c) =>
              c.pairId === first.pairId ? { ...c, isMatched: true } : c
            )
          );
          setFlippedCards([]);

          const nextStreak = streakRef.current + 1;
          streakRef.current = nextStreak;
          setStreak(nextStreak);
          maxStreakRef.current = Math.max(maxStreakRef.current, nextStreak);

          setStats((prev) => ({
            ...prev,
            correctClicks: prev.correctClicks + 1,
            maxStreak: Math.max(prev.maxStreak, nextStreak)
          }));

          const matchPoints = Math.round(150 * multiplier * difficultyBonus * gridBonus * dailyBonus);
          const remainingUnmatched = updatedCards.filter(
            (c) => !c.isMatched && c.pairId !== first.pairId && c.pairId !== -1
          );

          if (remainingUnmatched.length === 0) {
            setStatus('roundSuccess');
            triggerConfetti();
            const elapsedMs = Date.now() - userTurnStartRef.current;
            const parMs = Math.floor(totalTiles / 2) * 2800;
            const isFast = userTurnStartRef.current > 0 && elapsedMs <= parMs;
            if (isFast) speedBonusCountRef.current += 1;
            const speedFactor = isFast ? 1.25 : 1;
            const clearBonus = Math.round(200 * levelRef.current * difficultyBonus * gridBonus * dailyBonus * speedFactor);
            awardPoints(matchPoints + clearBonus, isFast);

            const nextLives = Math.min(3, livesRef.current + 1);
            livesRef.current = nextLives;
            setLives(nextLives);
            setStats((prev) => ({
              ...prev,
              roundsCompleted: prev.roundsCompleted + 1,
              totalResponseMs: prev.totalResponseMs + (userTurnStartRef.current > 0 ? Math.max(0, elapsedMs) : 0)
            }));
            recordRoundInCareer(levelRef.current);
            checkAchievements({
              roundCleared: true,
              streak: nextStreak,
              level: levelRef.current,
              mode,
              gridSize,
              daily: dailyMode,
              score: scoreRef.current
            });

            const currentLvl = levelRef.current;
            scheduleTimeout(() => {
              startMatchRound(currentLvl + 1);
            }, 1150);
          } else {
            awardPoints(matchPoints);
            checkAchievements({
              roundCleared: false,
              streak: nextStreak,
              level: levelRef.current,
              mode,
              gridSize,
              score: scoreRef.current
            });
          }
        }, 320);
      } else {
        scheduleTimeout(() => {
          playErrorSound();
          triggerMistakeFlash();
          setCards((prevCards) =>
            prevCards.map((c, i) =>
              i === first.index || i === second.index ? { ...c, isFlipped: false } : c
            )
          );
          setFlippedCards([]);
          setStreak(0);
          streakRef.current = 0;

          const remainingLives = lives - 1;
          livesRef.current = remainingLives;
          setLives(remainingLives);
          if (remainingLives <= 0) {
            triggerGameOver(maxStreakRef.current);
          }
        }, 720);
      }
    }
  }, [
    status,
    cards,
    flippedCards,
    playTileTone,
    triggerHaptic,
    scheduleTimeout,
    playSuccessSound,
    multiplier,
    difficultyBonus,
    gridBonus,
    dailyBonus,
    dailyMode,
    gridSize,
    mode,
    totalTiles,
    awardPoints,
    triggerConfetti,
    recordRoundInCareer,
    checkAchievements,
    startMatchRound,
    playErrorSound,
    triggerMistakeFlash,
    lives,
    triggerGameOver
  ]);

  // Handle tile click in Blitz Mode
  const handleBlitzClick = useCallback((tileIndex) => {
    if (status !== 'userTurn') return;
    const cur = blitzRoundRef.current;
    if (cur.resolved || cur.activeIndex === null) return;

    if (blitzStepTimerRef.current) {
      clearTimeout(blitzStepTimerRef.current);
      blitzStepTimerRef.current = null;
    }

    blitzRoundRef.current = { ...cur, resolved: true, activeIndex: null };
    setActiveTiles([]);
    setBlitzDecoyTile(null);

    clicksRef.current.total += 1;
    const isHit = tileIndex === cur.activeIndex && !cur.isDecoy;

    setStats((prev) => ({
      ...prev,
      totalClicks: prev.totalClicks + 1,
      correctClicks: prev.correctClicks + (isHit ? 1 : 0)
    }));

    if (!isHit) {
      playErrorSound();
      triggerMistakeFlash();
      setStreak(0);
      streakRef.current = 0;

      const remainingLives = livesRef.current - 1;
      livesRef.current = remainingLives;
      setLives(remainingLives);

      if (remainingLives <= 0) {
        triggerGameOver(maxStreakRef.current);
      } else {
        scheduleTimeout(() => spawnBlitzStep(levelRef.current), 420);
      }
      return;
    }

    playTileTone(tileIndex);
    triggerHaptic(12);
    if (tileFlashTimerRef.current) clearTimeout(tileFlashTimerRef.current);
    setActiveTiles([tileIndex]);
    tileFlashTimerRef.current = setTimeout(() => {
      setActiveTiles([]);
      tileFlashTimerRef.current = null;
    }, 140);

    const nextStreak = streakRef.current + 1;
    streakRef.current = nextStreak;
    setStreak(nextStreak);
    maxStreakRef.current = Math.max(maxStreakRef.current, nextStreak);
    setStats((prev) => ({
      ...prev,
      maxStreak: Math.max(prev.maxStreak, nextStreak)
    }));

    const nextDone = cur.done + 1;
    blitzRoundRef.current.done = nextDone;
    setBlitzProgress({ done: nextDone, total: cur.total });

    if (nextDone >= cur.total) {
      setStatus('roundSuccess');
      playSuccessSound();

      const elapsedMs = Date.now() - userTurnStartRef.current;
      const parMs = cur.total * 1050 + 600;
      const isFast = userTurnStartRef.current > 0 && elapsedMs <= parMs;
      if (isFast) speedBonusCountRef.current += 1;
      const speedFactor = isFast ? 1.25 : 1;

      const hitPts = Math.round(65 * multiplier * difficultyBonus * gridBonus * dailyBonus);
      const clearPts = Math.round(140 * levelRef.current * difficultyBonus * gridBonus * dailyBonus * speedFactor);
      awardPoints(hitPts + clearPts, isFast);

      setStats((prev) => ({
        ...prev,
        roundsCompleted: prev.roundsCompleted + 1,
        totalResponseMs: prev.totalResponseMs + (userTurnStartRef.current > 0 ? Math.max(0, elapsedMs) : 0)
      }));
      recordRoundInCareer(levelRef.current);
      checkAchievements({
        roundCleared: true,
        streak: nextStreak,
        level: levelRef.current,
        mode,
        gridSize,
        daily: dailyMode,
        score: scoreRef.current
      });
      if ((levelRef.current + 1) % 4 === 0) triggerConfetti();

      const nextLvl = levelRef.current + 1;
      scheduleTimeout(() => {
        if (startNextBlitzRef.current) {
          startNextBlitzRef.current(nextLvl);
        }
      }, 800);
    } else {
      const hitPts = Math.round(65 * multiplier * difficultyBonus * gridBonus * dailyBonus);
      awardPoints(hitPts);
      checkAchievements({
        roundCleared: false,
        streak: nextStreak,
        level: levelRef.current,
        mode,
        gridSize,
        daily: dailyMode,
        score: scoreRef.current
      });
      scheduleTimeout(() => spawnBlitzStep(levelRef.current), 180);
    }
  }, [
    status,
    playErrorSound,
    triggerMistakeFlash,
    triggerGameOver,
    scheduleTimeout,
    spawnBlitzStep,
    playTileTone,
    triggerHaptic,
    playSuccessSound,
    multiplier,
    difficultyBonus,
    gridBonus,
    dailyBonus,
    awardPoints,
    recordRoundInCareer,
    checkAchievements,
    mode,
    gridSize,
    dailyMode,
    triggerConfetti
  ]);

  // Dispatch click to correct mode handler
  const handleTileClick = useCallback((tileIndex) => {
    if (mode === 'sequence' || mode === 'reverse') {
      handleSequenceClick(tileIndex);
    } else if (mode === 'matrix') {
      handleMatrixClick(tileIndex);
    } else if (mode === 'match') {
      handleMatchCardClick(tileIndex);
    } else if (mode === 'blitz') {
      handleBlitzClick(tileIndex);
    }
  }, [mode, handleSequenceClick, handleMatrixClick, handleMatchCardClick, handleBlitzClick]);

  // Pause / Resume (prevent pausing mid-pair flip resolution & handle Blitz step pause cleanly)
  const togglePause = useCallback(() => {
    if (status === 'userTurn' && !(mode === 'match' && flippedCards.length >= 2)) {
      pausedAtRef.current = Date.now();
      if (mode === 'blitz') {
        if (blitzStepTimerRef.current) {
          clearTimeout(blitzStepTimerRef.current);
          blitzStepTimerRef.current = null;
        }
        blitzRoundRef.current = { ...blitzRoundRef.current, resolved: true, activeIndex: null };
        setActiveTiles([]);
        setBlitzDecoyTile(null);
      }
      setStatus('paused');
    } else if (status === 'paused') {
      if (pausedAtRef.current > 0 && userTurnStartRef.current > 0) {
        userTurnStartRef.current += Date.now() - pausedAtRef.current;
      }
      pausedAtRef.current = 0;
      setStatus('userTurn');
      if (mode === 'blitz') {
        scheduleTimeout(() => spawnBlitzStep(levelRef.current), 280);
      }
    }
  }, [status, mode, flippedCards.length, scheduleTimeout, spawnBlitzStep]);

  // Reset / Quit to menu
  const resetGame = useCallback(() => {
    clearAllTimers();
    scoreRef.current = 0;
    levelRef.current = 1;
    streakRef.current = 0;
    maxStreakRef.current = 0;
    livesRef.current = 3;
    speedBonusCountRef.current = 0;
    seqInputRef.current = [];
    userTurnStartRef.current = 0;
    pausedAtRef.current = 0;
    clicksRef.current = { total: 0, correct: 0 };
    blitzRoundRef.current = {
      done: 0,
      total: 0,
      activeIndex: null,
      isDecoy: false,
      resolved: true,
      consecutiveDecoys: 0,
      rng: Math.random
    };
    setStatus('idle');
    setScore(0);
    setLevel(1);
    setStreak(0);
    setLives(3);
    setMistakeFlash(false);
    setScorePopup(null);
    setActiveTiles([]);
    setBlitzDecoyTile(null);
    setBlitzProgress({ done: 0, total: 0 });
    setPlayerInputSequence([]);
    setTargetSequence([]);
    setMatrixFound(new Set());
    setMatrixMistakes(new Set());
    setFlippedCards([]);
  }, [clearAllTimers]);

  // Direct theme setter & cycler
  const selectTheme = useCallback((key) => {
    if (!THEMES[key]) return;
    const keys = Object.keys(THEMES);
    const idx = keys.indexOf(key);
    setThemeKey(key);
    setThemeToast(`${THEMES[key].name} (${idx + 1}/${keys.length})`);
    if (themeToastTimerRef.current) clearTimeout(themeToastTimerRef.current);
    themeToastTimerRef.current = setTimeout(() => {
      setThemeToast(null);
      themeToastTimerRef.current = null;
    }, 1600);
  }, []);

  const cycleTheme = useCallback(() => {
    const keys = Object.keys(THEMES);
    const currentIndex = keys.indexOf(themeKey);
    const nextIdx = (currentIndex + 1) % keys.length;
    selectTheme(keys[nextIdx]);
  }, [themeKey, selectTheme]);

  // Cycle sound synthesizer style
  const cycleSoundStyle = useCallback(() => {
    const keys = Object.keys(SOUND_STYLES);
    const idx = keys.indexOf(soundStyle);
    const nextKey = keys[(idx + 1) % keys.length];
    setSoundStyle(nextKey);
    setThemeToast(`Sound: ${SOUND_STYLES[nextKey].name}`);
    if (themeToastTimerRef.current) clearTimeout(themeToastTimerRef.current);
    themeToastTimerRef.current = setTimeout(() => {
      setThemeToast(null);
      themeToastTimerRef.current = null;
    }, 1500);
    const wave = SOUND_STYLES[nextKey].wave;
    playTone(523.25, 0.2, wave);
  }, [soundStyle, playTone]);

  // Compute round progress for UI bar
  const roundProgress = useMemo(() => {
    if (mode === 'sequence' || mode === 'reverse') {
      return { current: playerInputSequence.length, total: targetSequence.length };
    }
    if (mode === 'matrix') {
      return { current: matrixFound.size, total: matrixTargets.size };
    }
    if (mode === 'match') {
      const totalPairs = Math.floor(totalTiles / 2);
      const matchedPairs = Math.floor(
        cards.filter((c) => c.isMatched && c.pairId !== -1).length / 2
      );
      return { current: matchedPairs, total: totalPairs };
    }
    if (mode === 'blitz') {
      return { current: blitzProgress.done, total: blitzProgress.total };
    }
    return { current: 0, total: 0 };
  }, [mode, playerInputSequence.length, targetSequence.length, matrixFound.size, matrixTargets.size, totalTiles, cards, blitzProgress]);

  return {
    // Game config
    mode,
    setMode,
    gridSize,
    setGridSize,
    difficulty,
    setDifficulty,
    dailyMode,
    setDailyMode,
    dailyBestToday: career.dailyBestDate === getTodayDateStr() ? (career.dailyBestScore || 0) : 0,
    soundEnabled,
    setSoundEnabled,
    soundVolume,
    setSoundVolume,
    showKeyHints,
    setShowKeyHints,
    soundStyle,
    setSoundStyle,
    cycleSoundStyle,
    theme: THEMES[themeKey] || THEMES.studio,
    themeKey,
    themeToast,
    achievementToast,
    selectTheme,
    cycleTheme,
    themes: THEMES,

    // Game loop status & stats
    status,
    countdown,
    score,
    highScore,
    highScores,
    career,
    level,
    streak,
    multiplier,
    difficultyBonus,
    gridBonus,
    lives,
    hintAvailable,
    mistakeFlash,
    scorePopup,
    stats,
    roundProgress,
    totalTiles,

    // Active board state
    activeTiles,
    targetSequence,
    playerInputSequence,
    matrixTargets,
    matrixFound,
    matrixMistakes,
    cards,
    blitzDecoyTile,
    blitzStepInfo,

    // Actions
    startGame,
    handleTileClick,
    replaySequence,
    togglePause,
    resetGame,
    resetCareer,
    playTone
  };
}
