/**
 * statisticsService.js
 * Gerencia o histórico de aprendizado do jogador:
 * - Questões respondidas, acertos, erros, tempo médio
 * - Desempenho por categoria e por dificuldade
 * - Categorias dominadas vs. categorias que precisam de reforço
 * - Histórico de evolução ao longo das partidas
 */

import { ALL_CATEGORIES } from './questionGenerator.js';

export const CATEGORY_RECOMMENDED_MISSION = {
  'Progressão Geométrica': 'ch1',
  'Funções Exponenciais': 'ch2',
  'Logaritmos': 'ch3',
  'Frações': 'm_pocoes',
  'Porcentagem': 'm_pocoes',
  'Equações de 1º Grau': 'm_dcat',
  'Expressões Numéricas': 'm_dcat',
  'Operações Fundamentais': 'm_camara',
  'Potenciação e Radiciação': 'm_camara',
  'Problemas Contextualizados': 'm_camara',
};

export function createInitialStatistics() {
  return {
    totalAnswered: 0,
    totalFirstTryCorrect: 0,
    totalWrongAttempts: 0,
    totalMatches: 0,
    byCategory: {},
    byDifficulty: {
      facil: { answered: 0, firstTryCorrect: 0, wrongAttempts: 0 },
      medio: { answered: 0, firstTryCorrect: 0, wrongAttempts: 0 },
      dificil: { answered: 0, firstTryCorrect: 0, wrongAttempts: 0 },
    },
    masteredCategories: [],
    matchHistory: [], // últimas 25 partidas concluídas
    answeredLog: [], // últimas 60 questões respondidas
  };
}

export function isCategoryMastered(catStat) {
  if (!catStat || catStat.answered < 3) return false;
  const accuracy = (catStat.firstTryCorrect / catStat.answered) * 100;
  return accuracy >= 75;
}

export function recordQuestionStatistics(
  statistics,
  {
    question,
    wrongAttempts = 0,
    hintsUsed = 0,
    responseSeconds = 15,
    xpEarned = 0,
    pointsEarned = 0,
  }
) {
  const prev = statistics ? { ...createInitialStatistics(), ...statistics } : createInitialStatistics();
  const category = question.category || 'Operações Fundamentais';
  const diff = ['facil', 'medio', 'dificil'].includes(question.difficulty) ? question.difficulty : 'facil';
  const firstTry = wrongAttempts === 0;

  const prevCat = prev.byCategory?.[category] || {
    answered: 0,
    firstTryCorrect: 0,
    wrongAttempts: 0,
    totalSeconds: 0,
  };
  const nextCat = {
    answered: prevCat.answered + 1,
    firstTryCorrect: prevCat.firstTryCorrect + (firstTry ? 1 : 0),
    wrongAttempts: prevCat.wrongAttempts + wrongAttempts,
    totalSeconds: prevCat.totalSeconds + Math.max(1, Math.round(responseSeconds || 10)),
  };

  const nextByCategory = {
    ...(prev.byCategory || {}),
    [category]: nextCat,
  };

  const prevDiff = prev.byDifficulty?.[diff] || { answered: 0, firstTryCorrect: 0, wrongAttempts: 0 };
  const nextByDifficulty = {
    ...(prev.byDifficulty || {}),
    [diff]: {
      answered: prevDiff.answered + 1,
      firstTryCorrect: prevDiff.firstTryCorrect + (firstTry ? 1 : 0),
      wrongAttempts: prevDiff.wrongAttempts + wrongAttempts,
    },
  };

  const prevMastered = new Set(prev.masteredCategories || []);
  let newlyMasteredCategory = null;
  if (!prevMastered.has(category) && isCategoryMastered(nextCat)) {
    prevMastered.add(category);
    newlyMasteredCategory = category;
  }

  const logEntry = {
    id: question.id,
    title: question.title,
    category,
    difficulty: diff,
    source: question.source || 'manual',
    firstTry,
    wrongAttempts,
    hintsUsed,
    xpEarned,
    pointsEarned,
    answeredAt: new Date().toISOString(),
  };

  return {
    statistics: {
      ...prev,
      totalAnswered: (prev.totalAnswered || 0) + 1,
      totalFirstTryCorrect: (prev.totalFirstTryCorrect || 0) + (firstTry ? 1 : 0),
      totalWrongAttempts: (prev.totalWrongAttempts || 0) + wrongAttempts,
      byCategory: nextByCategory,
      byDifficulty: nextByDifficulty,
      masteredCategories: Array.from(prevMastered),
      answeredLog: [...(prev.answeredLog || []).slice(-59), logEntry],
    },
    newlyMasteredCategory,
  };
}

export function recordMatchCompletedStatistics(
  statistics,
  {
    missionId,
    missionTitle,
    totalQuestions,
    firstTryCount,
    wrongAttempts,
    xpEarned,
    pointsEarned,
    elapsedSeconds,
    finalDifficulty,
  }
) {
  const prev = statistics ? { ...createInitialStatistics(), ...statistics } : createInitialStatistics();
  const matchNumber = (prev.totalMatches || 0) + 1;
  const accuracy = totalQuestions > 0 ? Math.round((firstTryCount / totalQuestions) * 100) : 0;

  const entry = {
    matchNumber,
    missionId,
    missionTitle,
    totalQuestions,
    firstTryCount,
    wrongAttempts,
    accuracy,
    xpEarned,
    pointsEarned,
    elapsedSeconds,
    finalDifficulty: finalDifficulty || 'facil',
    completedAt: new Date().toISOString(),
  };

  return {
    ...prev,
    totalMatches: matchNumber,
    matchHistory: [...(prev.matchHistory || []).slice(-24), entry],
  };
}

/**
 * Gera visão analítica consolidada para o Painel de Estatísticas do Jogador.
 */
export function getLearningInsights(statistics) {
  const stats = statistics ? { ...createInitialStatistics(), ...statistics } : createInitialStatistics();

  const overallAccuracy =
    stats.totalAnswered > 0
      ? Math.round((stats.totalFirstTryCorrect / stats.totalAnswered) * 100)
      : 0;

  const categoriesBreakdown = ALL_CATEGORIES.map((category) => {
    const rec = stats.byCategory?.[category] || {
      answered: 0,
      firstTryCorrect: 0,
      wrongAttempts: 0,
      totalSeconds: 0,
    };
    const accuracy = rec.answered > 0 ? Math.round((rec.firstTryCorrect / rec.answered) * 100) : null;
    let status = 'nao_praticado';
    if (rec.answered > 0) {
      if (rec.answered >= 3 && accuracy >= 75) status = 'dominado';
      else if (accuracy < 60 || rec.wrongAttempts >= rec.answered) status = 'reforco';
      else status = 'evoluindo';
    }

    return {
      category,
      answered: rec.answered,
      firstTryCorrect: rec.firstTryCorrect,
      wrongAttempts: rec.wrongAttempts,
      avgSeconds: rec.answered > 0 ? Math.round(rec.totalSeconds / rec.answered) : 0,
      accuracy,
      status,
      recommendedMissionId: CATEGORY_RECOMMENDED_MISSION[category] || 'm_camara',
    };
  });

  const masteredCategories = categoriesBreakdown.filter((c) => c.status === 'dominado');
  const strugglingCategories = categoriesBreakdown.filter((c) => c.status === 'reforco');

  const difficultyBreakdown = ['facil', 'medio', 'dificil'].map((diff) => {
    const rec = stats.byDifficulty?.[diff] || { answered: 0, firstTryCorrect: 0, wrongAttempts: 0 };
    const accuracy = rec.answered > 0 ? Math.round((rec.firstTryCorrect / rec.answered) * 100) : 0;
    return {
      difficulty: diff,
      answered: rec.answered,
      firstTryCorrect: rec.firstTryCorrect,
      wrongAttempts: rec.wrongAttempts,
      accuracy,
    };
  });

  return {
    totalAnswered: stats.totalAnswered,
    totalFirstTryCorrect: stats.totalFirstTryCorrect,
    totalWrongAttempts: stats.totalWrongAttempts,
    totalMatches: stats.totalMatches,
    overallAccuracy,
    categoriesBreakdown,
    masteredCategories,
    strugglingCategories,
    difficultyBreakdown,
    matchHistory: stats.matchHistory || [],
    recentQuestions: (stats.answeredLog || []).slice(-10).reverse(),
  };
}
