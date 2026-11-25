import { getChapterById } from '../data/chapters.js';
import { createInitialProgress } from './storage.js';
import { updateAdaptiveDifficulty } from '../services/adaptiveDifficultyService.js';
import {
  calculateMissionCompletionReward,
  calculateQuestionRewards,
  evaluatePlayerAchievements,
  getLevelInfo,
} from '../services/progressionService.js';
import {
  recordMatchCompletedStatistics,
  recordQuestionStatistics,
} from '../services/statisticsService.js';

export function evaluateNewAchievements(state) {
  return evaluatePlayerAchievements(state);
}

/**
 * Retorna o resumo de uma missão/capítulo (usando a última partida dinâmica salva
 * ou o fallback de progresso clássico).
 */
export function getChapterSummary(progress, chapterId) {
  const chapter = getChapterById(chapterId);
  const stats = progress.chapterStats?.[chapterId] || {
    elapsedSeconds: 0,
    bonusAwarded: false,
    runsCount: 0,
    bestAccuracy: 0,
    lastQuestions: [],
  };

  // Se houver um lastMatchSummary exatamente desta missão, ou lastQuestions salvas
  const lastMatch =
    progress.lastMatchSummary?.missionId === chapterId ? progress.lastMatchSummary : null;

  if (lastMatch) {
    return {
      chapter,
      total: lastMatch.total,
      solvedCount: lastMatch.solvedCount,
      firstTryCount: lastMatch.firstTryCount,
      totalWrongAttempts: lastMatch.totalWrongAttempts,
      pointsEarned: lastMatch.pointsEarned,
      xpEarned: lastMatch.xpEarned,
      bonus: lastMatch.bonusPoints,
      bonusXp: lastMatch.bonusXp,
      elapsedSeconds: lastMatch.elapsedSeconds,
      accuracy: lastMatch.accuracy,
      bestAccuracy: Math.max(stats.bestAccuracy || 0, lastMatch.accuracy),
      runsCount: stats.runsCount || 1,
      questionsReviewed: lastMatch.questionsReviewed || [],
      isCompleted: progress.completedChapters.includes(chapterId),
    };
  }

  // Fallback para exibição no Mapa da Jornada
  const total = chapter.questionCount || chapter.challenges.length || 6;
  const isCompleted = progress.completedChapters.includes(chapterId);
  const activeForThis =
    progress.activeSession && progress.activeSession.missionId === chapterId && !progress.activeSession.completed
      ? progress.activeSession
      : null;

  let solvedCount = 0;
  if (activeForThis) {
    solvedCount = activeForThis.outcomes.length;
  } else if (isCompleted) {
    solvedCount = total;
  } else {
    solvedCount = chapter.challenges.filter((c) => progress.challengeProgress?.[c.id]?.solved).length;
  }

  return {
    chapter,
    total,
    solvedCount: Math.min(total, solvedCount),
    firstTryCount: isCompleted ? Math.round(((stats.bestAccuracy || 80) / 100) * total) : 0,
    totalWrongAttempts: 0,
    pointsEarned: 0,
    xpEarned: 0,
    bonus: stats.bonusAwarded ? chapter.completionBonus : 0,
    bonusXp: 0,
    elapsedSeconds: stats.elapsedSeconds || 0,
    accuracy: stats.bestAccuracy || 0,
    bestAccuracy: stats.bestAccuracy || 0,
    runsCount: stats.runsCount || 0,
    questionsReviewed: stats.lastQuestions || chapter.challenges,
    isCompleted,
  };
}

/**
 * Registra um ERRO em tempo real para alimentar imediatamente a dificuldade adaptativa!
 */
export function recordWrongAttempt(progress, missionId, challenge) {
  const mission = getChapterById(missionId);
  const adaptiveUpdate = updateAdaptiveDifficulty(progress.adaptiveState, {
    isCorrect: false,
    wrongAttemptsOnQuestion: 1,
    category: challenge.category,
    minDifficulty: mission.minDifficulty,
    maxDifficulty: mission.maxDifficulty,
  });

  return {
    nextProgress: {
      ...progress,
      streak: 0,
      adaptiveState: adaptiveUpdate.state,
    },
    difficultyShift: adaptiveUpdate.shifted,
    newDifficulty: adaptiveUpdate.newDifficulty,
  };
}

/**
 * Registra a resolução de um desafio dinâmico (em qualquer capítulo ou expedição),
 * atualizando pontos, XP, nível, dificuldade adaptativa, histórico, sessão e conquistas.
 */
export function recordChallengeSolved(
  progress,
  chapterId,
  challenge,
  {
    wrongAttempts = 0,
    hintsUsed = 0,
    userAnswer = '',
    responseSeconds = 15,
    isFinalChallengeOfRun = false,
    sessionSnapshot = null,
  }
) {
  const mission = getChapterById(chapterId);
  const firstTry = wrongAttempts === 0;
  const prevLevelInfo = getLevelInfo(progress.xp || 0);

  const nextStreak = firstTry ? (progress.streak || 0) + 1 : 0;
  const nextBestStreak = Math.max(progress.bestStreak || 0, nextStreak);

  // 1. Recompensas da questão
  const rewards = calculateQuestionRewards({
    difficulty: challenge.difficulty || progress.adaptiveState?.currentDifficulty || 'facil',
    wrongAttempts,
    hintsUsed,
    streak: nextStreak,
    isBonus: Boolean(challenge.isBonus),
  });

  // 2. Atualiza dificuldade adaptativa
  const adaptiveUpdate = updateAdaptiveDifficulty(progress.adaptiveState, {
    isCorrect: true,
    wrongAttemptsOnQuestion: wrongAttempts,
    responseSeconds,
    category: challenge.category,
    minDifficulty: mission.minDifficulty,
    maxDifficulty: mission.maxDifficulty,
  });

  // 3. Atualiza estatísticas e verifica domínio de categoria
  const statsRes = recordQuestionStatistics(progress.statistics, {
    question: challenge,
    wrongAttempts,
    hintsUsed,
    responseSeconds,
    xpEarned: rewards.xpEarned,
    pointsEarned: rewards.pointsEarned,
  });

  const masteryBonusXp = statsRes.newlyMasteredCategory ? 100 : 0;

  // 4. Mantém challengeProgress compatível e lista de questões recentes
  const nextChallengeProgress = {
    ...progress.challengeProgress,
    [challenge.id]: {
      solved: true,
      wrongAttempts,
      hintsUsed,
      pointsEarned: rewards.pointsEarned,
      xpEarned: rewards.xpEarned,
      userAnswer,
      firstTry,
    },
  };

  const nextRecentIds = [
    ...(progress.recentQuestionIds || []).filter((id) => id !== challenge.id),
    challenge.id,
  ].slice(-28);

  // 5. Se concluiu a partida inteira agora, concede recompensas de missão e desbloqueios
  const alreadyCompletedBefore = progress.completedChapters.includes(chapterId);
  const nextCompletedChapters = [...progress.completedChapters];
  const nextUnlockedChapters = [...progress.unlockedChapters];
  const prevChapStat = progress.chapterStats?.[chapterId] || {
    elapsedSeconds: 0,
    completedAt: null,
    bonusAwarded: false,
    runsCount: 0,
    bestAccuracy: 0,
    lastQuestions: [],
  };

  let missionBonusPoints = 0;
  let missionBonusXp = 0;
  let finalStatistics = statsRes.statistics;
  let lastMatchSummary = progress.lastMatchSummary;
  let updatedChapStat = { ...prevChapStat };

  // Enriquecer o último outcome da sessão com pointsEarned e xpEarned exatos
  let enrichedSession = sessionSnapshot;
  if (sessionSnapshot && Array.isArray(sessionSnapshot.outcomes) && sessionSnapshot.outcomes.length > 0) {
    const copyOutcomes = [...sessionSnapshot.outcomes];
    const lastIdx = copyOutcomes.length - 1;
    copyOutcomes[lastIdx] = {
      ...copyOutcomes[lastIdx],
      pointsEarned: rewards.pointsEarned,
      xpEarned: rewards.xpEarned,
    };
    enrichedSession = {
      ...sessionSnapshot,
      outcomes: copyOutcomes,
      completed: Boolean(isFinalChallengeOfRun || sessionSnapshot.completed),
    };
  }

  if (isFinalChallengeOfRun) {
    const completionReward = calculateMissionCompletionReward(mission, alreadyCompletedBefore);
    missionBonusPoints = completionReward.bonusPoints;
    missionBonusXp = completionReward.bonusXp;

    if (!nextCompletedChapters.includes(chapterId)) {
      nextCompletedChapters.push(chapterId);
    }
    if (chapterId === 'ch1' && !nextUnlockedChapters.includes('ch2')) {
      nextUnlockedChapters.push('ch2');
    }
    if (chapterId === 'ch2' && !nextUnlockedChapters.includes('ch3')) {
      nextUnlockedChapters.push('ch3');
    }

    const allOutcomes = enrichedSession?.outcomes || [];
    const totalQ = allOutcomes.length;
    const firstTryCount = allOutcomes.filter((o) => o.firstTry).length;
    const totalWrongs = allOutcomes.reduce((s, o) => s + (o.wrongAttempts || 0), 0);
    const runPoints =
      allOutcomes.reduce((s, o) => s + (o.pointsEarned || 0), 0) + missionBonusPoints;
    const runXp =
      allOutcomes.reduce((s, o) => s + (o.xpEarned || 0), 0) + missionBonusXp + masteryBonusXp;
    const runAccuracy = totalQ > 0 ? Math.round((firstTryCount / totalQ) * 100) : 100;
    const runElapsed = enrichedSession?.elapsedSeconds || prevChapStat.elapsedSeconds || 30;

    finalStatistics = recordMatchCompletedStatistics(finalStatistics, {
      missionId: chapterId,
      missionTitle: mission.title,
      totalQuestions: totalQ,
      firstTryCount,
      wrongAttempts: totalWrongs,
      xpEarned: runXp,
      pointsEarned: runPoints,
      elapsedSeconds: runElapsed,
      finalDifficulty: adaptiveUpdate.newDifficulty,
    });

    const questionsReviewed = (enrichedSession?.questions || []).map((q, idx) => ({
      ...q,
      outcome: allOutcomes[idx] || null,
    }));

    updatedChapStat = {
      ...prevChapStat,
      completedAt: new Date().toISOString(),
      bonusAwarded: true,
      runsCount: (prevChapStat.runsCount || 0) + 1,
      bestAccuracy: Math.max(prevChapStat.bestAccuracy || 0, runAccuracy),
      elapsedSeconds: runElapsed,
      lastQuestions: questionsReviewed,
    };

    lastMatchSummary = {
      missionId: chapterId,
      total: totalQ,
      solvedCount: totalQ,
      firstTryCount,
      totalWrongAttempts: totalWrongs,
      pointsEarned: runPoints,
      xpEarned: runXp,
      bonusPoints: missionBonusPoints,
      bonusXp: missionBonusXp,
      elapsedSeconds: runElapsed,
      accuracy: runAccuracy,
      questionsReviewed,
    };
  }

  const totalXpAdded = rewards.xpEarned + missionBonusXp + masteryBonusXp;
  const nextTotalXp = (progress.xp || 0) + totalXpAdded;
  const newLevelInfo = getLevelInfo(nextTotalXp);
  const leveledUp = newLevelInfo.level > prevLevelInfo.level;

  const draft = {
    ...progress,
    score: (progress.score || 0) + rewards.pointsEarned + missionBonusPoints,
    xp: nextTotalXp,
    streak: nextStreak,
    bestStreak: nextBestStreak,
    challengeProgress: nextChallengeProgress,
    completedChapters: nextCompletedChapters,
    unlockedChapters: nextUnlockedChapters,
    chapterStats: {
      ...progress.chapterStats,
      [chapterId]: updatedChapStat,
    },
    adaptiveState: adaptiveUpdate.state,
    statistics: finalStatistics,
    recentQuestionIds: nextRecentIds,
    activeSession: enrichedSession || progress.activeSession,
    lastMatchSummary,
  };

  const { achievements, newlyUnlocked } = evaluatePlayerAchievements(draft);

  return {
    nextProgress: {
      ...draft,
      achievements,
    },
    pointsAwarded: rewards.pointsEarned,
    xpAwarded: rewards.xpEarned + masteryBonusXp,
    chapterBonusAdded: missionBonusPoints,
    missionBonusXp,
    newlyMasteredCategory: statsRes.newlyMasteredCategory,
    difficultyShift: adaptiveUpdate.shifted,
    newDifficulty: adaptiveUpdate.newDifficulty,
    leveledUp,
    newLevelInfo,
    chapterCompletedNow: isFinalChallengeOfRun,
    newlyUnlocked,
  };
}

export function startNewJourney(playerName, houseId) {
  const fresh = createInitialProgress();
  const started = {
    ...fresh,
    hasStarted: true,
    playerName: playerName.trim() || 'Jovem Bruxo',
    houseId: houseId || 'grifinoria',
  };
  const { achievements, newlyUnlocked } = evaluatePlayerAchievements(started);
  return {
    progress: { ...started, achievements },
    newlyUnlocked,
  };
}
