import { parseMathInput, validateUserAnswer } from '../services/questionValidator.js';

export function normalizeNumericInput(raw) {
  return parseMathInput(raw);
}

export function validateAnswer(challenge, userAnswer) {
  return validateUserAnswer(challenge, userAnswer);
}

export function calculateChallengePoints({ wrongAttempts = 0, hintsUsed = 0, isBonus = false }) {
  const base = isBonus ? 180 : 120;
  const attemptPenalty = Math.min(wrongAttempts, 4) * 20;
  const hintPenalty = Math.min(hintsUsed, 3) * 10;
  const minPoints = isBonus ? 60 : 40;
  return Math.max(minPoints, base - attemptPenalty - hintPenalty);
}

export function getHogwartsGrade(accuracyPercent) {
  if (accuracyPercent >= 90) {
    return {
      code: 'O',
      title: 'Ótimo (N.O.M. Supremo)',
      description: 'Desempenho extraordinário digno dos maiores bruxos de Hogwarts!',
    };
  }
  if (accuracyPercent >= 75) {
    return {
      code: 'EE',
      title: 'Excede Expectativas',
      description: 'Excelente domínio matemático! Os professores estão impressionados.',
    };
  }
  if (accuracyPercent >= 55) {
    return {
      code: 'A',
      title: 'Aceitável',
      description: 'Você superou os desafios e aprendeu com cada tentativa. Continue praticando!',
    };
  }
  return {
    code: 'P',
    title: 'Aprendiz Persistente',
    description: 'Você não desistiu e concluiu a missão! Revisar o Grimório deixará seus feitiços ainda mais fortes.',
  };
}

export function formatDuration(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds || 0));
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  if (mins === 0) return `${remSecs}s`;
  return `${mins}min ${String(remSecs).padStart(2, '0')}s`;
}
