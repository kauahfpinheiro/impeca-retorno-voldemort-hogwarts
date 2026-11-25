/**
 * questionService.js (Question Engine)
 * Seleciona desafios combinando o banco manual (questionBank.json) e os geradores procedurais:
 * - Não repete questões na mesma partida.
 * - Evita repetir questões respondidas recentemente pelo jogador.
 * - Alterna equilibradamente entre questões cadastradas ("manual") e geradas ("generated").
 * - Evita apresentar o mesmo modelo matemático (templateId) consecutivamente.
 * - Distribui subcategorias/categorias de maneira equilibrada na partida.
 * - Valida matematicamente toda questão antes de entregá-la.
 */

import questionBank from '../data/questionBank.json' with { type: 'json' };
import { getChapterById } from '../data/chapters.js';
import { generateProceduralQuestion } from './questionGenerator.js';
import { validateQuestionObject } from './questionValidator.js';
import { getEffectiveDifficulty } from './adaptiveDifficultyService.js';

function pickRandom(arr, rng = Math.random) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(rng() * arr.length)];
}

export function getAllManualQuestions() {
  return questionBank;
}

/**
 * Escolhe a próxima categoria da missão buscando equilibrar os assuntos na partida.
 */
function pickBalancedCategory(categories, categoryCounts = {}, lastCategory = null, rng = Math.random) {
  if (!Array.isArray(categories) || categories.length === 0) {
    return 'Operações Fundamentais';
  }
  if (categories.length === 1) return categories[0];

  const minCount = Math.min(...categories.map((c) => categoryCounts[c] || 0));
  let candidates = categories.filter((c) => (categoryCounts[c] || 0) <= minCount);

  if (candidates.length > 1 && lastCategory) {
    const different = candidates.filter((c) => c !== lastCategory);
    if (different.length > 0) candidates = different;
  }

  return pickRandom(candidates, rng);
}

/**
 * Busca uma questão manual elegível respeitando missão/categoria, dificuldade, não-repetição e modelo.
 */
function findManualCandidate({
  missionId,
  category,
  difficulty,
  usedIds,
  recentIds,
  lastTemplateId,
  requireBonus = false,
  rng = Math.random,
}) {
  const pool = questionBank.filter((q) => {
    if (usedIds.has(q.id)) return false;
    if (requireBonus && !q.isBonus) return false;
    if (!requireBonus && q.isBonus) return false;
    const matchesMission = Array.isArray(q.missionIds) && q.missionIds.includes(missionId);
    const matchesCategory = q.category === category;
    return matchesMission || matchesCategory;
  });

  if (pool.length === 0) return null;

  // Prioridade 1: missão exata + dificuldade exata + não recente + modelo diferente
  const tier1 = pool.filter(
    (q) =>
      q.missionIds?.includes(missionId) &&
      q.difficulty === difficulty &&
      !recentIds.has(q.id) &&
      q.templateId !== lastTemplateId
  );
  if (tier1.length > 0) return pickRandom(tier1, rng);

  // Prioridade 2: categoria compatível + dificuldade exata + não recente + modelo diferente
  const tier2 = pool.filter(
    (q) =>
      q.category === category &&
      q.difficulty === difficulty &&
      !recentIds.has(q.id) &&
      q.templateId !== lastTemplateId
  );
  if (tier2.length > 0) return pickRandom(tier2, rng);

  // Prioridade 3: missão ou categoria + não recente + modelo diferente (qualquer dificuldade próxima)
  const tier3 = pool.filter(
    (q) =>
      (q.missionIds?.includes(missionId) || q.category === category) &&
      !recentIds.has(q.id) &&
      q.templateId !== lastTemplateId
  );
  if (tier3.length > 0) return pickRandom(tier3, rng);

  // Prioridade 4: ainda não usada nesta partida e modelo diferente (caso jogador já tenha visto quase todo o banco manual)
  const tier4 = pool.filter(
    (q) =>
      (q.missionIds?.includes(missionId) || q.category === category) &&
      q.templateId !== lastTemplateId
  );
  if (tier4.length > 0) return pickRandom(tier4, rng);

  return null;
}

/**
 * Decora a questão selecionada com metadados de combate caso esteja na Batalha Final.
 */
function decorateForMission(question, mission, slotIndex) {
  const copy = {
    ...question,
    order: slotIndex + 1,
  };

  if (mission.isBattle) {
    const isFinalBonusSlot = Boolean(mission.bonusCategory && slotIndex === mission.questionCount - 1);
    if (isFinalBonusSlot) {
      copy.isBonus = true;
      copy.damage = 0;
      copy.spellName = copy.spellName || 'Colloportus Temporis!';
    } else {
      copy.isBonus = false;
      const mainTurns = mission.bonusCategory ? mission.questionCount - 1 : mission.questionCount;
      copy.damage = Math.round((mission.bossMaxEnergy || 1000) / Math.max(1, mainTurns));
      copy.spellName = copy.spellName || 'Expelliarmus!';
    }
  }

  return copy;
}

/**
 * Seleciona dinamicamente a PRÓXIMA questão para uma sessão ativa,
 * levando em conta a dificuldade adaptativa em tempo real!
 */
export function selectNextQuestionForSession({
  missionId,
  slotIndex = 0,
  sessionQuestions = [],
  adaptiveState = null,
  recentQuestionIds = [],
  preferredCategory = null,
  rng = Math.random,
}) {
  const mission = getChapterById(missionId);
  const usedIds = new Set(sessionQuestions.map((q) => q.id));
  const usedSignatures = new Set(sessionQuestions.map((q) => q.signature || q.id));
  const recentIds = new Set(recentQuestionIds || []);

  const prevQuestion = sessionQuestions.length > 0 ? sessionQuestions[sessionQuestions.length - 1] : null;
  const lastSource = prevQuestion?.source || null;
  const lastTemplateId = prevQuestion?.templateId || null;
  const lastCategory = prevQuestion?.category || null;

  // Contagem de categorias já usadas na sessão
  const categoryCounts = {};
  for (const q of sessionQuestions) {
    categoryCounts[q.category] = (categoryCounts[q.category] || 0) + 1;
  }

  const isBonusSlot = Boolean(mission.isBattle && mission.bonusCategory && slotIndex === mission.questionCount - 1);

  const targetCategory = isBonusSlot
    ? mission.bonusCategory
    : preferredCategory && mission.categories.includes(preferredCategory)
      ? preferredCategory
      : pickBalancedCategory(mission.categories, categoryCounts, lastCategory, rng);

  const effectiveDifficulty = getEffectiveDifficulty(adaptiveState, mission, targetCategory);

  // Alterna equilibradamente entre "manual" e "generated"
  const manualUsedCount = sessionQuestions.filter((q) => q.source === 'manual').length;
  const generatedUsedCount = sessionQuestions.filter((q) => q.source === 'generated').length;

  let preferManual;
  if (lastSource === 'manual') {
    preferManual = false;
  } else if (lastSource === 'generated') {
    preferManual = true;
  } else if (manualUsedCount !== generatedUsedCount) {
    preferManual = manualUsedCount < generatedUsedCount;
  } else {
    preferManual = rng() < 0.5;
  }

  let chosen = null;

  if (preferManual) {
    const manual = findManualCandidate({
      missionId,
      category: targetCategory,
      difficulty: effectiveDifficulty,
      usedIds,
      recentIds,
      lastTemplateId,
      requireBonus: isBonusSlot,
      rng,
    });
    if (manual && validateQuestionObject(manual).valid) {
      chosen = manual;
    }
  }

  if (!chosen) {
    const generated = generateProceduralQuestion({
      category: targetCategory,
      difficulty: effectiveDifficulty,
      excludeSignatures: usedSignatures,
      excludeTemplateId: lastTemplateId,
      rng,
    });
    if (validateQuestionObject(generated).valid) {
      chosen = generated;
    }
  }

  // Fallback de segurança caso preferManual fosse false mas por algum motivo raríssimo precisasse do manual
  if (!chosen) {
    const fallbackManual = findManualCandidate({
      missionId,
      category: targetCategory,
      difficulty: effectiveDifficulty,
      usedIds,
      recentIds: new Set(),
      lastTemplateId: null,
      requireBonus: isBonusSlot,
      rng,
    });
    if (fallbackManual) chosen = fallbackManual;
  }

  return decorateForMission(chosen, mission, slotIndex);
}

/**
 * Cria o estado inicial de uma partida dinâmica para uma missão/capítulo,
 * sorteando imediatamente o 1º desafio (os seguintes são selecionados em tempo real
 * conforme a dificuldade adaptativa do jogador evolui!).
 */
export function createDynamicSession({
  missionId,
  adaptiveState,
  recentQuestionIds = [],
  preferredCategory = null,
  rng = Math.random,
}) {
  const mission = getChapterById(missionId);
  const firstQuestion = selectNextQuestionForSession({
    missionId,
    slotIndex: 0,
    sessionQuestions: [],
    adaptiveState,
    recentQuestionIds,
    preferredCategory,
    rng,
  });

  return {
    sessionId: `sess-${missionId}-${Date.now()}-${Math.floor(rng() * 10000)}`,
    missionId,
    totalSlots: mission.questionCount || 6,
    currentIndex: 0,
    questions: [firstQuestion],
    outcomes: [], // { questionId, category, difficulty, source, firstTry, wrongAttempts, hintsUsed, xpEarned, pointsEarned, responseSeconds, userAnswer }
    bossEnergy: mission.bossMaxEnergy || 1000,
    playerShield: 100,
    startedAt: new Date().toISOString(),
    elapsedSeconds: 0,
    completed: false,
  };
}

/**
 * Gera uma partida completa de N questões de uma só vez (útil para simulações e testes automatizados).
 */
export function generateFullMissionDeck({
  missionId,
  adaptiveState,
  recentQuestionIds = [],
  rng = Math.random,
}) {
  const mission = getChapterById(missionId);
  const count = mission.questionCount || 6;
  const deck = [];

  for (let i = 0; i < count; i++) {
    const nextQ = selectNextQuestionForSession({
      missionId,
      slotIndex: i,
      sessionQuestions: deck,
      adaptiveState,
      recentQuestionIds,
      rng,
    });
    deck.push(nextQ);
  }

  return deck;
}
