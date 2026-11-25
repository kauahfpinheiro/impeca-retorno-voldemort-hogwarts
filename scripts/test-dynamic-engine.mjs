import assert from 'node:assert/strict';
import { ALL_MISSIONS } from '../src/data/chapters.js';
import {
  parseMathInput,
  validateQuestionObject,
  validateUserAnswer,
} from '../src/services/questionValidator.js';
import {
  ALL_CATEGORIES,
  generateProceduralQuestion,
} from '../src/services/questionGenerator.js';
import {
  createInitialAdaptiveState,
  updateAdaptiveDifficulty,
} from '../src/services/adaptiveDifficultyService.js';
import {
  createDynamicSession,
  generateFullMissionDeck,
  getAllManualQuestions,
} from '../src/services/questionService.js';
import {
  calculateQuestionRewards,
  getLevelInfo,
} from '../src/services/progressionService.js';
import {
  createInitialStatistics,
  getLearningInsights,
  recordQuestionStatistics,
} from '../src/services/statisticsService.js';
import { migrateProgressToV2 } from '../src/engine/storage.js';
import { recordChallengeSolved, recordWrongAttempt, startNewJourney } from '../src/engine/gameReducer.js';

console.log('⚡ Iniciando suíte de testes do Sistema Dinâmico de Questões de Hogwarts...\n');

/* ============================================================================
   1. TESTE DO BANCO MANUAL E DO VALIDADOR
   ============================================================================ */
const manualBank = getAllManualQuestions();
assert.ok(manualBank.length >= 25, 'Banco manual deve possuir amplo conjunto de questões');

const manualIds = new Set();
for (const q of manualBank) {
  assert.ok(!manualIds.has(q.id), `ID duplicado no banco manual: ${q.id}`);
  manualIds.add(q.id);

  const check = validateQuestionObject(q);
  assert.equal(
    check.valid,
    true,
    `Questão manual inválida (${q.id}): ${check.errors.join('; ')}`
  );

  assert.equal(validateUserAnswer(q, q.correctAnswer), true, `Validação falhou para resposta correta de ${q.id}`);
  assert.equal(validateUserAnswer(q, ''), false, `Resposta vazia deveria ser rejeitada em ${q.id}`);
}
console.log(`✅ [1/6] Banco manual validado: ${manualBank.length} questões íntegras e sem duplicidade.`);

// Validador de frações e decimais com vírgula
assert.ok(Math.abs(parseMathInput('7/12') - 7 / 12) < 1e-9);
assert.ok(Math.abs(parseMathInput('14,5') - 14.5) < 1e-9);
assert.equal(Number.isNaN(parseMathInput('10/0')), true, 'Divisão por zero deve retornar NaN');

// Validador deve rejeitar questão defeituosa (alternativa duplicada ou resposta ausente)
const badChoice = {
  id: 'bad-1',
  question: 'Quanto é 2 + 2?',
  category: 'Operações Fundamentais',
  difficulty: 'facil',
  type: 'choice',
  source: 'generated',
  options: [
    { id: 'a', label: '4' },
    { id: 'b', label: '4' },
    { id: 'c', label: '5' },
    { id: 'd', label: '6' },
  ],
  correctAnswer: 'a',
  hints: ['Dica 1', 'Dica 2'],
  resolution: ['2 + 2 = 4'],
  explanation: 'Soma elementar de dois mais dois.',
};
assert.equal(validateQuestionObject(badChoice).valid, false, 'Validador deve detectar alternativas duplicadas');

/* ============================================================================
   2. TESTE DE ESTRESSE DOS GERADORES PROCEDURAIS (600 QUESTÕES!)
   ============================================================================ */
let generatedCount = 0;
for (const category of ALL_CATEGORIES) {
  for (const difficulty of ['facil', 'medio', 'dificil']) {
    const signatures = new Set();
    for (let i = 0; i < 20; i++) {
      const q = generateProceduralQuestion({ category, difficulty });
      const check = validateQuestionObject(q);
      assert.equal(
        check.valid,
        true,
        `Questão gerada inválida em ${category} (${difficulty}): ${check.errors.join('; ')}`
      );
      assert.equal(q.category, category);
      assert.equal(q.difficulty, difficulty);
      assert.equal(q.source, 'generated');
      assert.equal(validateUserAnswer(q, q.correctAnswer), true, `Resposta gerada falhou em ${q.id}`);

      if (q.type === 'choice') {
        const wrongOpt = q.options.find((o) => o.id !== q.correctAnswer);
        assert.ok(wrongOpt, 'Deve existir alternativa incorreta');
        assert.equal(validateUserAnswer(q, wrongOpt.id), false);
      } else {
        assert.equal(validateUserAnswer(q, Number(q.correctAnswer) + 13), false);
      }

      signatures.add(q.signature || q.question);
      generatedCount += 1;
    }
    assert.ok(
      signatures.size >= 3,
      `Gerador de "${category}" (${difficulty}) deve produzir exercícios variados (gerou ${signatures.size} únicos em 20)`
    );
  }
}
console.log(`✅ [2/6] Geradores procedurais testados sob estresse: ${generatedCount} questões válidas em ${ALL_CATEGORIES.length} categorias.`);

/* ============================================================================
   3. TESTE DO ADAPTIVE DIFFICULTY ENGINE
   ============================================================================ */
let adState = createInitialAdaptiveState();
assert.equal(adState.currentDifficulty, 'facil');

// 3 acertos seguidos limpos -> sobe para 'medio'
for (let i = 0; i < 3; i++) {
  const res = updateAdaptiveDifficulty(adState, {
    isCorrect: true,
    wrongAttemptsOnQuestion: 0,
    category: 'Equações de 1º Grau',
  });
  adState = res.state;
}
assert.equal(adState.currentDifficulty, 'medio', '3 acertos consecutivos devem elevar dificuldade para médio');

// Mais 3 acertos seguidos limpos -> sobe para 'dificil'
for (let i = 0; i < 3; i++) {
  const res = updateAdaptiveDifficulty(adState, {
    isCorrect: true,
    wrongAttemptsOnQuestion: 0,
    category: 'Equações de 1º Grau',
  });
  adState = res.state;
}
assert.equal(adState.currentDifficulty, 'dificil', 'Mais 3 acertos consecutivos devem elevar dificuldade para difícil');

// Teto máximo respeitado
const ceilingRes = updateAdaptiveDifficulty(adState, {
  isCorrect: true,
  wrongAttemptsOnQuestion: 0,
  category: 'Equações de 1º Grau',
});
assert.equal(ceilingRes.newDifficulty, 'dificil', 'Não deve ultrapassar difícil');

// 2 erros consecutivos -> reduz suavemente 1 nível (para 'medio', nunca direto para 'facil'!)
let downRes = updateAdaptiveDifficulty(adState, { isCorrect: false, category: 'Equações de 1º Grau' });
adState = downRes.state;
assert.equal(adState.currentDifficulty, 'dificil', '1 único erro não deve derrubar o nível imediatamente');

downRes = updateAdaptiveDifficulty(adState, { isCorrect: false, category: 'Equações de 1º Grau' });
adState = downRes.state;
assert.equal(adState.currentDifficulty, 'medio', '2 erros consecutivos devem reduzir para médio sem salto brusco');

// Mais 2 erros consecutivos -> reduz para 'facil' e respeita limite mínimo
adState = updateAdaptiveDifficulty(adState, { isCorrect: false, category: 'Equações de 1º Grau' }).state;
adState = updateAdaptiveDifficulty(adState, { isCorrect: false, category: 'Equações de 1º Grau' }).state;
assert.equal(adState.currentDifficulty, 'facil', '2 novos erros devem reduzir para fácil');

adState = updateAdaptiveDifficulty(adState, { isCorrect: false, category: 'Equações de 1º Grau' }).state;
adState = updateAdaptiveDifficulty(adState, { isCorrect: false, category: 'Equações de 1º Grau' }).state;
assert.equal(adState.currentDifficulty, 'facil', 'Deve respeitar o limite mínimo fácil');

console.log('✅ [3/6] Adaptive Difficulty Engine validado (subida gradual, queda suave e limites).');

/* ============================================================================
   4. TESTE DO QUESTION ENGINE (ALEATORIEDADE, NÃO-REPETIÇÃO, REPLAY E BATALHA)
   ============================================================================ */
for (const mission of ALL_MISSIONS) {
  const deck1 = generateFullMissionDeck({
    missionId: mission.id,
    adaptiveState: createInitialAdaptiveState(),
    recentQuestionIds: [],
  });

  assert.equal(deck1.length, mission.questionCount, `Deck de ${mission.id} deve ter ${mission.questionCount} questões`);

  // Sem repetição na mesma partida
  const idsInMatch = new Set(deck1.map((q) => q.id));
  const sigsInMatch = new Set(deck1.map((q) => q.signature || q.id));
  assert.equal(idsInMatch.size, deck1.length, `Repetição de ID detectada na mesma partida de ${mission.id}`);
  assert.equal(sigsInMatch.size, deck1.length, `Repetição de assinatura detectada na mesma partida de ${mission.id}`);

  // Presença híbrida (manual e generated) na partida
  const hasManual = deck1.some((q) => q.source === 'manual');
  const hasGenerated = deck1.some((q) => q.source === 'generated');
  assert.ok(hasManual && hasGenerated, `Partida de ${mission.id} deve combinar questões manuais e geradas`);

  // Segunda partida passando deck1 como histórico recente deve trazer desafios diferentes!
  const deck2 = generateFullMissionDeck({
    missionId: mission.id,
    adaptiveState: createInitialAdaptiveState(),
    recentQuestionIds: deck1.map((q) => q.id),
  });
  const deck1Key = deck1.map((q) => q.question).join('||');
  const deck2Key = deck2.map((q) => q.question).join('||');
  assert.notEqual(deck1Key, deck2Key, `Rejogar ${mission.id} deve produzir desafios diferentes`);

  // Verificação especial da Batalha Final (ch3)
  if (mission.id === 'ch3') {
    const mainDamage = deck1.slice(0, 5).reduce((s, q) => s + (q.damage || 0), 0);
    assert.equal(mainDamage, mission.bossMaxEnergy, 'Os 5 turnos principais devem somar exatamente o HP de Voldemort');
    assert.equal(deck1[5].isBonus, true, 'O 6º turno da Batalha Final deve ser o Desafio Bônus de Logaritmos');
    assert.equal(deck1[5].category, 'Logaritmos');
  }
}
console.log(`✅ [4/6] Question Engine validado nas ${ALL_MISSIONS.length} missões (sem repetição, híbrido e rejogável).`);

/* ============================================================================
   5. TESTE DE PROGRESSÃO (XP, NÍVEIS, ESTATÍSTICAS E RECOMENDAÇÕES)
   ============================================================================ */
assert.equal(getLevelInfo(0).level, 1);
assert.equal(getLevelInfo(260).level, 2);
assert.ok(getLevelInfo(6500).level >= 10);

const rHard = calculateQuestionRewards({ difficulty: 'dificil', wrongAttempts: 0, hintsUsed: 0, streak: 3 });
const rEasy = calculateQuestionRewards({ difficulty: 'facil', wrongAttempts: 0, hintsUsed: 0, streak: 0 });
assert.ok(rHard.xpEarned > rEasy.xpEarned, 'Dificuldade alta + streak devem conceder mais XP');

let stats = createInitialStatistics();
for (let i = 0; i < 4; i++) {
  const q = generateProceduralQuestion({ category: 'Frações', difficulty: 'medio' });
  stats = recordQuestionStatistics(stats, { question: q, wrongAttempts: 0, xpEarned: 80, pointsEarned: 150 }).statistics;
}
for (let i = 0; i < 3; i++) {
  const q = generateProceduralQuestion({ category: 'Equações de 1º Grau', difficulty: 'facil' });
  stats = recordQuestionStatistics(stats, { question: q, wrongAttempts: 2, xpEarned: 40, pointsEarned: 70 }).statistics;
}
const insights = getLearningInsights(stats);
assert.ok(insights.masteredCategories.some((c) => c.category === 'Frações'), 'Frações com 4/4 de 1ª deve constar como dominada');
assert.ok(insights.strugglingCategories.some((c) => c.category === 'Equações de 1º Grau'), 'Equações com erros recorrentes deve sugerir reforço');

console.log('✅ [5/6] Progressão de XP, Níveis e Estatísticas de domínio/reforço validados.');

/* ============================================================================
   6. TESTE DE FLUXO COMPLETO DO JOGO E MIGRAÇÃO V1 -> V2
   ============================================================================ */
const legacyV1Save = {
  version: 1,
  hasStarted: true,
  introCompleted: true,
  playerName: 'Harry',
  houseId: 'grifinoria',
  score: 890,
  streak: 2,
  bestStreak: 4,
  unlockedChapters: ['ch1', 'ch2'],
  completedChapters: ['ch1'],
  challengeProgress: {
    'ch1-q1': { solved: true, firstTry: true, wrongAttempts: 0, pointsEarned: 120 },
    'ch1-q2': { solved: true, firstTry: true, wrongAttempts: 0, pointsEarned: 120 },
  },
  achievements: ['carta_hogwarts', 'detetive_biblioteca'],
};

const migrated = migrateProgressToV2(legacyV1Save);
assert.equal(migrated.version, 2);
assert.equal(migrated.playerName, 'Harry');
assert.equal(migrated.score, 890);
assert.ok(migrated.xp > 0, 'Save v1 migrado deve receber XP proporcional sem zerar progresso');
assert.ok(migrated.unlockedChapters.includes('ch2'), 'Capítulos desbloqueados no v1 devem ser preservados');
assert.ok(migrated.unlockedChapters.includes('m_pocoes'), 'Novas expedições de Hogwarts devem estar liberadas');
assert.ok(migrated.achievements.includes('detetive_biblioteca'), 'Conquistas antigas preservadas');

// Simula uma partida dinâmica completa usando startNewJourney + createDynamicSession + recordChallengeSolved
let { progress: simProgress } = startNewJourney('Hermione', 'grifinoria');
const session = createDynamicSession({
  missionId: 'm_pocoes',
  adaptiveState: simProgress.adaptiveState,
  recentQuestionIds: simProgress.recentQuestionIds,
});
assert.equal(session.questions.length, 1);

const wrongRes = recordWrongAttempt(simProgress, 'm_pocoes', session.questions[0]);
assert.equal(wrongRes.nextProgress.streak, 0);

const solveRes = recordChallengeSolved(simProgress, 'm_pocoes', session.questions[0], {
  wrongAttempts: 0,
  hintsUsed: 0,
  userAnswer: session.questions[0].correctAnswer,
  responseSeconds: 8,
  isFinalChallengeOfRun: true,
  sessionSnapshot: {
    ...session,
    totalSlots: 1,
    outcomes: [
      {
        questionId: session.questions[0].id,
        category: session.questions[0].category,
        difficulty: session.questions[0].difficulty,
        source: session.questions[0].source,
        firstTry: true,
        wrongAttempts: 0,
        hintsUsed: 0,
      },
    ],
  },
});

assert.ok(solveRes.nextProgress.xp > 0);
assert.ok(solveRes.nextProgress.score > 0);
assert.ok(solveRes.nextProgress.completedChapters.includes('m_pocoes'));
assert.ok(solveRes.nextProgress.achievements.includes('alquimista_pocoes'));
assert.equal(
  solveRes.nextProgress.activeSession?.sessionId,
  session.sessionId,
  'Sessão deve manter sessionId até o clique em Concluir Missão para não desmontar o feedback final'
);
assert.equal(
  solveRes.nextProgress.activeSession?.completed,
  true,
  'Sessão finalizada deve marcar completed=true'
);

console.log('✅ [6/6] Migração v1→v2 e ciclo completo de partida/recompensas validados com sucesso!\n');
console.log('🎉 TODOS OS TESTES PASSARAM COM 0 ERROS!');
