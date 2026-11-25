/**
 * adaptiveDifficultyService.js
 * Controla a progressão natural da dificuldade (fácil, médio, difícil)
 * acompanhando acertos/erros consecutivos, taxa recente, tempo de resposta e categorias.
 */

export const DIFFICULTY_LEVELS = ['facil', 'medio', 'dificil'];

export const DIFFICULTY_META = {
  facil: {
    id: 'facil',
    label: 'Fácil',
    wizardRank: 'Aprendiz',
    xpMultiplier: 1.0,
    color: '#86efac',
  },
  medio: {
    id: 'medio',
    label: 'Médio',
    wizardRank: 'Auror',
    xpMultiplier: 1.25,
    color: '#fde047',
  },
  dificil: {
    id: 'dificil',
    label: 'Difícil',
    wizardRank: 'Ordem de Merlin',
    xpMultiplier: 1.55,
    color: '#fca5a5',
  },
};

export function createInitialAdaptiveState() {
  return {
    currentDifficulty: 'facil',
    consecutiveCorrect: 0,
    consecutiveWrong: 0,
    recentWindow: [], // últimos 10 resultados { correct, responseSeconds, category, difficulty }
    categoryLevels: {}, // category -> 'facil' | 'medio' | 'dificil'
    lastShift: null, // 'up' | 'down' | null
  };
}

export function difficultyToIndex(diff) {
  const idx = DIFFICULTY_LEVELS.indexOf(diff);
  return idx >= 0 ? idx : 0;
}

export function clampDifficulty(diff, minDiff = 'facil', maxDiff = 'dificil') {
  const minIdx = difficultyToIndex(minDiff);
  const maxIdx = Math.max(minIdx, difficultyToIndex(maxDiff));
  const curIdx = difficultyToIndex(diff);
  const clamped = Math.min(maxIdx, Math.max(minIdx, curIdx));
  return DIFFICULTY_LEVELS[clamped];
}

/**
 * Determina a dificuldade efetiva para a próxima questão considerando:
 * - o nível adaptativo global do jogador,
 * - o domínio específico na categoria (quando disponível),
 * - os limites narrativos (minDifficulty / maxDifficulty / initialDifficulty) da missão.
 */
export function getEffectiveDifficulty(adaptiveState, missionConfig = {}, category = null) {
  const state = adaptiveState || createInitialAdaptiveState();
  const minDiff = missionConfig.minDifficulty || 'facil';
  const maxDiff = missionConfig.maxDifficulty || 'dificil';

  let baseIdx = difficultyToIndex(state.currentDifficulty || missionConfig.initialDifficulty || 'facil');

  if (category && state.categoryLevels?.[category]) {
    const catIdx = difficultyToIndex(state.categoryLevels[category]);
    // Média suave tendendo ao nível atual para evitar saltos bruscos
    baseIdx = Math.round((baseIdx * 2 + catIdx) / 3);
  }

  return clampDifficulty(DIFFICULTY_LEVELS[baseIdx], minDiff, maxDiff);
}

/**
 * Registra uma tentativa (acerto ou erro) e atualiza o estado adaptativo.
 * Regras principais:
 * - 3 acertos consecutivos (sem erros antes na questão): sobe 1 nível.
 * - 2 erros consecutivos: desce 1 nível.
 * - Desempenho estável: mantém o nível.
 * - Mudanças nunca pulam mais de 1 nível por vez.
 */
export function updateAdaptiveDifficulty(
  adaptiveState,
  {
    isCorrect,
    wrongAttemptsOnQuestion = 0,
    responseSeconds = 15,
    category = 'Geral',
    minDifficulty = 'facil',
    maxDifficulty = 'dificil',
  }
) {
  const prev = adaptiveState ? { ...createInitialAdaptiveState(), ...adaptiveState } : createInitialAdaptiveState();
  let curIdx = difficultyToIndex(prev.currentDifficulty);

  const cleanHit = Boolean(isCorrect && wrongAttemptsOnQuestion === 0);
  let nextConsecutiveCorrect = prev.consecutiveCorrect || 0;
  let nextConsecutiveWrong = prev.consecutiveWrong || 0;
  let shift = null;

  const nextWindow = [
    ...(prev.recentWindow || []).slice(-9),
    {
      correct: Boolean(isCorrect),
      cleanHit,
      responseSeconds: Math.max(1, Number(responseSeconds) || 15),
      category,
      difficulty: prev.currentDifficulty,
    },
  ];

  if (isCorrect) {
    nextConsecutiveWrong = 0;
    if (cleanHit) {
      nextConsecutiveCorrect += 1;
    } else {
      // Acertou após errar na mesma questão: estabiliza sem contar como sequência limpa
      nextConsecutiveCorrect = 0;
    }

    // Verifica promoção: 3 acertos limpos consecutivos
    if (nextConsecutiveCorrect >= 3) {
      const recentAccuracy =
        nextWindow.filter((item) => item.correct).length / Math.max(1, nextWindow.length);
      if (recentAccuracy >= 0.55 && curIdx < DIFFICULTY_LEVELS.length - 1) {
        curIdx += 1;
        shift = 'up';
      }
      nextConsecutiveCorrect = 0;
    }
  } else {
    nextConsecutiveCorrect = 0;
    nextConsecutiveWrong += 1;

    // Verifica redução: 2 erros consecutivos
    if (nextConsecutiveWrong >= 2) {
      if (curIdx > 0) {
        curIdx -= 1;
        shift = 'down';
      }
      nextConsecutiveWrong = 0;
    }
  }

  const nextDifficulty = clampDifficulty(DIFFICULTY_LEVELS[curIdx], minDifficulty, maxDifficulty);

  // Atualiza também o nível estimado da categoria
  const nextCategoryLevels = { ...(prev.categoryLevels || {}) };
  const catEvents = nextWindow.filter((w) => w.category === category);
  if (catEvents.length >= 2) {
    const catCleanRate = catEvents.filter((w) => w.cleanHit).length / catEvents.length;
    const curCatIdx = difficultyToIndex(nextCategoryLevels[category] || prev.currentDifficulty);
    if (catCleanRate >= 0.75 && curCatIdx < 2) {
      nextCategoryLevels[category] = DIFFICULTY_LEVELS[curCatIdx + 1];
    } else if (catCleanRate <= 0.34 && curCatIdx > 0) {
      nextCategoryLevels[category] = DIFFICULTY_LEVELS[curCatIdx - 1];
    } else if (!nextCategoryLevels[category]) {
      nextCategoryLevels[category] = nextDifficulty;
    }
  } else if (!nextCategoryLevels[category]) {
    nextCategoryLevels[category] = nextDifficulty;
  }

  return {
    state: {
      currentDifficulty: nextDifficulty,
      consecutiveCorrect: nextConsecutiveCorrect,
      consecutiveWrong: nextConsecutiveWrong,
      recentWindow: nextWindow,
      categoryLevels: nextCategoryLevels,
      lastShift: shift,
    },
    previousDifficulty: prev.currentDifficulty,
    newDifficulty: nextDifficulty,
    shifted: nextDifficulty !== prev.currentDifficulty ? shift : null,
  };
}
