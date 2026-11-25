import { createInitialAdaptiveState } from '../services/adaptiveDifficultyService.js';
import { createInitialStatistics } from '../services/statisticsService.js';

const STORAGE_KEY = 'voldemort_math_quest_save_v1';

const DEFAULT_UNLOCKED_MISSIONS = ['ch1', 'm_pocoes', 'm_dcat', 'm_camara'];

export function createInitialProgress() {
  return {
    version: 2,
    hasStarted: false,
    introCompleted: false,
    playerName: '',
    houseId: 'grifinoria',
    score: 0,
    xp: 0,
    streak: 0,
    bestStreak: 0,
    unlockedChapters: [...DEFAULT_UNLOCKED_MISSIONS],
    completedChapters: [],
    challengeProgress: {},
    chapterStats: {
      ch1: { elapsedSeconds: 0, completedAt: null, bonusAwarded: false, runsCount: 0, bestAccuracy: 0, lastQuestions: [] },
      ch2: { elapsedSeconds: 0, completedAt: null, bonusAwarded: false, runsCount: 0, bestAccuracy: 0, lastQuestions: [] },
      ch3: { elapsedSeconds: 0, completedAt: null, bonusAwarded: false, runsCount: 0, bestAccuracy: 0, lastQuestions: [] },
      m_pocoes: { elapsedSeconds: 0, completedAt: null, bonusAwarded: false, runsCount: 0, bestAccuracy: 0, lastQuestions: [] },
      m_dcat: { elapsedSeconds: 0, completedAt: null, bonusAwarded: false, runsCount: 0, bestAccuracy: 0, lastQuestions: [] },
      m_camara: { elapsedSeconds: 0, completedAt: null, bonusAwarded: false, runsCount: 0, bestAccuracy: 0, lastQuestions: [] },
    },
    adaptiveState: createInitialAdaptiveState(),
    statistics: createInitialStatistics(),
    recentQuestionIds: [],
    activeSession: null, // persiste partida em andamento contra recarregamento acidental
    lastMatchSummary: null,
    achievements: [],
    lastUpdatedAt: null,
  };
}

/**
 * Migra de forma transparente dados salvos na versão 1 para a estrutura versão 2,
 * preservando 100% do progresso, pontos, capítulos e conquistas do jogador!
 */
export function migrateProgressToV2(parsed) {
  const base = createInitialProgress();
  if (!parsed || typeof parsed !== 'object') return base;

  const mergedUnlocked = Array.from(
    new Set([
      ...DEFAULT_UNLOCKED_MISSIONS,
      ...(Array.isArray(parsed.unlockedChapters) ? parsed.unlockedChapters : []),
    ])
  );

  const mergedChapterStats = { ...base.chapterStats };
  if (parsed.chapterStats && typeof parsed.chapterStats === 'object') {
    for (const key of Object.keys(mergedChapterStats)) {
      if (parsed.chapterStats[key]) {
        mergedChapterStats[key] = {
          ...mergedChapterStats[key],
          ...parsed.chapterStats[key],
        };
      }
    }
  }

  // Se era um save v1 sem XP nem estatísticas, estima XP proporcional aos desafios já resolvidos
  let migratedXp = typeof parsed.xp === 'number' ? parsed.xp : 0;
  let migratedStats = parsed.statistics
    ? {
        ...base.statistics,
        ...parsed.statistics,
        byCategory: { ...(parsed.statistics.byCategory || {}) },
        byDifficulty: { ...base.statistics.byDifficulty, ...(parsed.statistics.byDifficulty || {}) },
        masteredCategories: Array.isArray(parsed.statistics.masteredCategories)
          ? parsed.statistics.masteredCategories
          : [],
        matchHistory: Array.isArray(parsed.statistics.matchHistory) ? parsed.statistics.matchHistory : [],
        answeredLog: Array.isArray(parsed.statistics.answeredLog) ? parsed.statistics.answeredLog : [],
      }
    : createInitialStatistics();

  if (!parsed.version || parsed.version < 2) {
    const legacyRecords = Object.values(parsed.challengeProgress || {}).filter((r) => r && r.solved);
    if (migratedXp === 0 && legacyRecords.length > 0) {
      migratedXp = legacyRecords.length * 70 + (parsed.completedChapters?.length || 0) * 180;
    }
    if (migratedStats.totalAnswered === 0 && legacyRecords.length > 0) {
      migratedStats = {
        ...migratedStats,
        totalAnswered: legacyRecords.length,
        totalFirstTryCorrect: legacyRecords.filter((r) => r.firstTry).length,
        totalWrongAttempts: legacyRecords.reduce((s, r) => s + (r.wrongAttempts || 0), 0),
        totalMatches: parsed.completedChapters?.length || 0,
      };
    }
  }

  return {
    ...base,
    ...parsed,
    version: 2,
    xp: migratedXp,
    unlockedChapters: mergedUnlocked,
    completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
    challengeProgress: parsed.challengeProgress || {},
    chapterStats: mergedChapterStats,
    adaptiveState: parsed.adaptiveState
      ? { ...base.adaptiveState, ...parsed.adaptiveState }
      : base.adaptiveState,
    statistics: migratedStats,
    recentQuestionIds: Array.isArray(parsed.recentQuestionIds) ? parsed.recentQuestionIds.slice(-30) : [],
    activeSession: parsed.activeSession || null,
    lastMatchSummary: parsed.lastMatchSummary || null,
    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
  };
}

export function loadProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return migrateProgressToV2(parsed);
  } catch {
    return null;
  }
}

export function saveProgress(progress) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const payload = {
      ...progress,
      version: 2,
      lastUpdatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignora falhas de quota / modo privado de forma segura
  }
}

export function clearProgress() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
