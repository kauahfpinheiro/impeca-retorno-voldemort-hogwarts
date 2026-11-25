/**
 * progressionService.js
 * Sistema de XP, Níveis de Bruxo, bônus por consistência/sequência e avaliação de Conquistas.
 */

import { DIFFICULTY_META } from './adaptiveDifficultyService.js';

export const WIZARD_LEVELS = [
  { level: 1, minXp: 0, title: 'Estudante do 1º Ano' },
  { level: 2, minXp: 250, title: 'Aprendiz de Feitiços' },
  { level: 3, minXp: 600, title: 'Monitor da Casa' },
  { level: 4, minXp: 1050, title: 'Membro da Armada' },
  { level: 5, minXp: 1600, title: 'Mestre em Aritmancia' },
  { level: 6, minXp: 2300, title: 'Auror Júnior' },
  { level: 7, minXp: 3100, title: 'Auror de Elite' },
  { level: 8, minXp: 4050, title: 'Professor de Hogwarts' },
  { level: 9, minXp: 5150, title: 'Guardião das Relíquias' },
  { level: 10, minXp: 6400, title: 'Ordem de Merlin — 1ª Classe' },
];

export function getLevelInfo(xp = 0) {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let current = WIZARD_LEVELS[0];
  let next = WIZARD_LEVELS[1];

  for (let i = 0; i < WIZARD_LEVELS.length; i++) {
    if (safeXp >= WIZARD_LEVELS[i].minXp) {
      current = WIZARD_LEVELS[i];
      next = WIZARD_LEVELS[i + 1] || null;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      xp: safeXp,
      currentFloor: current.minXp,
      nextCeiling: null,
      progressPercent: 100,
      xpToNext: 0,
    };
  }

  const span = next.minXp - current.minXp;
  const gainedInLevel = safeXp - current.minXp;
  const progressPercent = Math.min(100, Math.round((gainedInLevel / Math.max(1, span)) * 100));

  return {
    level: current.level,
    title: current.title,
    xp: safeXp,
    currentFloor: current.minXp,
    nextCeiling: next.minXp,
    progressPercent,
    xpToNext: Math.max(0, next.minXp - safeXp),
  };
}

/**
 * Calcula recompensas (Pontos e XP) para uma questão resolvida,
 * valorizando raciocínio consistente, dificuldade atual e sequência de acertos.
 */
export function calculateQuestionRewards({
  difficulty = 'facil',
  wrongAttempts = 0,
  hintsUsed = 0,
  streak = 0,
  isBonus = false,
}) {
  const mult = DIFFICULTY_META[difficulty]?.xpMultiplier || 1.0;

  // Pontos clássicos escalados pela dificuldade
  const basePoints = isBonus ? 180 : 120;
  const attemptPenalty = Math.min(wrongAttempts, 4) * 20;
  const hintPenalty = Math.min(hintsUsed, 3) * 10;
  const rawPoints = Math.max(isBonus ? 65 : 45, basePoints - attemptPenalty - hintPenalty);
  const streakBonusPts = wrongAttempts === 0 ? Math.min(streak * 8, 40) : 0;
  const pointsEarned = Math.round(rawPoints * mult) + streakBonusPts;

  // XP de evolução
  const baseXp = isBonus ? 95 : 65;
  const xpAttemptReduction = Math.min(wrongAttempts, 3) * 12;
  const xpHintReduction = Math.min(hintsUsed, 3) * 5;
  const firstTryBonusXp = wrongAttempts === 0 ? 15 : 0;
  const streakBonusXp = wrongAttempts === 0 ? Math.min(streak * 6, 30) : 0;
  const xpEarned = Math.round(Math.max(25, baseXp - xpAttemptReduction - xpHintReduction) * mult) + firstTryBonusXp + streakBonusXp;

  return {
    pointsEarned,
    xpEarned,
    streakBonusPts,
    streakBonusXp,
  };
}

/**
 * Calcula recompensas de conclusão de missão (1ª conclusão dá 100%, partidas seguintes dão 65%
 * para incentivar rejogar missões com novos desafios!).
 */
export function calculateMissionCompletionReward(mission, alreadyCompletedBefore) {
  const factor = alreadyCompletedBefore ? 0.65 : 1.0;
  return {
    bonusPoints: Math.round((mission.completionBonus || 200) * factor),
    bonusXp: Math.round((mission.xpReward || 180) * factor),
  };
}

/**
 * Avalia todas as 14 conquistas combinando campanha, aulas dinâmicas, adaptatividade e domínio.
 */
export function evaluatePlayerAchievements(state) {
  const earned = new Set(state.achievements || []);
  const newlyUnlocked = [];

  const grant = (id) => {
    if (!earned.has(id)) {
      earned.add(id);
      newlyUnlocked.push(id);
    }
  };

  if (state.hasStarted) {
    grant('carta_hogwarts');
  }

  const solvedLegacy = Object.values(state.challengeProgress || {}).filter((p) => p.solved);
  const totalFirstTryStats = state.statistics?.totalFirstTryCorrect || 0;

  if (totalFirstTryStats > 0 || solvedLegacy.some((p) => p.firstTry)) {
    grant('primeira_fagulha');
  }

  if ((state.bestStreak || 0) >= 3) {
    grant('olho_aguia');
  }

  if ((state.bestStreak || 0) >= 5) {
    grant('imparavel_cinco');
  }

  if (state.completedChapters?.includes('ch1')) {
    grant('detetive_biblioteca');
  }

  if (state.completedChapters?.includes('ch2')) {
    grant('mestre_observatorio');
  }

  if (state.completedChapters?.includes('ch3')) {
    grant('guardiao_hogwarts');
  }

  const solvedLogarithm =
    Boolean(state.challengeProgress?.['ch3-q6']?.solved) ||
    (state.statistics?.byCategory?.['Logaritmos']?.answered || 0) > 0;
  if (solvedLogarithm) {
    grant('senhor_logaritmos');
  }

  if (state.completedChapters?.includes('m_pocoes')) {
    grant('alquimista_pocoes');
  }

  if (state.completedChapters?.includes('m_dcat')) {
    grant('duelista_dcat');
  }

  if (state.completedChapters?.includes('m_camara')) {
    grant('explorador_secreto');
  }

  if (
    state.adaptiveState?.currentDifficulty === 'dificil' ||
    (state.statistics?.byDifficulty?.dificil?.answered || 0) > 0
  ) {
    grant('ordem_merlin');
  }

  if ((state.statistics?.masteredCategories?.length || 0) >= 3) {
    grant('sabio_aritmancia');
  }

  // Bruxo Lendário: 3 capítulos principais concluídos e >= 80% de precisão geral
  const allCampaignDone =
    state.completedChapters?.includes('ch1') &&
    state.completedChapters?.includes('ch2') &&
    state.completedChapters?.includes('ch3');

  if (allCampaignDone) {
    const totalAns = state.statistics?.totalAnswered || solvedLegacy.length;
    const firstTryAns =
      state.statistics?.totalAnswered > 0
        ? state.statistics.totalFirstTryCorrect
        : solvedLegacy.filter((p) => p.firstTry).length;

    if (totalAns >= 18 && (firstTryAns / totalAns) * 100 >= 80) {
      grant('bruxo_lendario');
    }
  }

  return {
    achievements: Array.from(earned),
    newlyUnlocked,
  };
}
