/**
 * questionValidator.js
 * Responsável por validar tanto a integridade estrutural/matemática das questões
 * (cadastradas ou geradas proceduralmente) quanto as respostas enviadas pelo jogador.
 */

const VALID_DIFFICULTIES = new Set(['facil', 'medio', 'dificil']);
const VALID_TYPES = new Set(['choice', 'number']);
const VALID_SOURCES = new Set(['manual', 'generated']);

/**
 * Converte entradas numéricas do usuário (inteiros, decimais com vírgula/ponto ou frações simples "a/b")
 * em um número finito para comparação segura.
 */
export function parseMathInput(raw) {
  if (raw === null || raw === undefined) return NaN;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : NaN;
  }

  const cleaned = String(raw)
    .trim()
    .replace(/\s+/g, '')
    .replace(',', '.');

  if (!cleaned) return NaN;

  // Suporte a frações simples como "3/4" ou "-5/2"
  if (/^[+-]?\d+(\.\d+)?\/[+-]?\d+(\.\d+)?$/.test(cleaned)) {
    const [numStr, denStr] = cleaned.split('/');
    const num = Number(numStr);
    const den = Number(denStr);
    if (!Number.isFinite(num) || !Number.isFinite(den) || Math.abs(den) < 1e-12) {
      return NaN;
    }
    return num / den;
  }

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : NaN;
}

/**
 * Verifica se a resposta do jogador está matematicamente correta para a questão dada.
 */
export function validateUserAnswer(question, userAnswer) {
  if (!question) return false;

  if (question.type === 'choice') {
    if (userAnswer === null || userAnswer === undefined) return false;
    return String(userAnswer).trim().toLowerCase() === String(question.correctAnswer).trim().toLowerCase();
  }

  if (question.type === 'number') {
    const userVal = parseMathInput(userAnswer);
    const expectedVal = parseMathInput(question.correctAnswer);
    if (Number.isNaN(userVal) || Number.isNaN(expectedVal)) return false;
    const tolerance = typeof question.tolerance === 'number' ? question.tolerance : 1e-4;
    return Math.abs(userVal - expectedVal) <= tolerance;
  }

  return false;
}

/**
 * Valida rigorosamente uma questão (manual ou gerada) antes de exibi-la ao jogador.
 * Retorna { valid: boolean, errors: string[] }.
 */
export function validateQuestionObject(question) {
  const errors = [];

  if (!question || typeof question !== 'object') {
    return { valid: false, errors: ['Questão nula ou inválida.'] };
  }

  if (!question.id || typeof question.id !== 'string') {
    errors.push('Identificador único (id) ausente.');
  }
  if (!question.question || typeof question.question !== 'string' || question.question.trim().length < 5) {
    errors.push(`Enunciado inválido em ${question.id || '?'}.`);
  }
  if (!question.category || typeof question.category !== 'string') {
    errors.push(`Categoria ausente em ${question.id || '?'}.`);
  }
  if (!VALID_DIFFICULTIES.has(question.difficulty)) {
    errors.push(`Dificuldade inválida "${question.difficulty}" em ${question.id || '?'}.`);
  }
  if (!VALID_TYPES.has(question.type)) {
    errors.push(`Tipo inválido "${question.type}" em ${question.id || '?'}.`);
  }
  if (!VALID_SOURCES.has(question.source)) {
    errors.push(`Fonte inválida "${question.source}" em ${question.id || '?'}.`);
  }

  if (!Array.isArray(question.hints) || question.hints.length < 2) {
    errors.push(`Dicas insuficientes em ${question.id || '?'}.`);
  }
  if (!Array.isArray(question.resolution) || question.resolution.length < 1) {
    errors.push(`Resolução ausente em ${question.id || '?'}.`);
  }
  if (!question.explanation || typeof question.explanation !== 'string' || question.explanation.trim().length < 10) {
    errors.push(`Explicação didática ausente em ${question.id || '?'}.`);
  }

  if (question.type === 'number') {
    const expected = parseMathInput(question.correctAnswer);
    if (!Number.isFinite(expected) || Number.isNaN(expected)) {
      errors.push(`Resposta numérica inválida "${question.correctAnswer}" em ${question.id || '?'}.`);
    }
    if (!question.displayAnswer || String(question.displayAnswer).trim() === '') {
      errors.push(`displayAnswer ausente em ${question.id || '?'}.`);
    }
  } else if (question.type === 'choice') {
    if (!Array.isArray(question.options) || question.options.length < 4) {
      errors.push(`Questão de múltipla escolha deve ter pelo menos 4 alternativas em ${question.id || '?'}.`);
    } else {
      const ids = new Set();
      const normalizedLabels = new Set();

      for (const opt of question.options) {
        if (!opt || !opt.id || opt.label === undefined || opt.label === null || String(opt.label).trim() === '') {
          errors.push(`Alternativa malformada em ${question.id || '?'}.`);
          continue;
        }
        const idLower = String(opt.id).toLowerCase();
        const labelNorm = String(opt.label).trim().toLowerCase();
        if (ids.has(idLower)) {
          errors.push(`ID de alternativa duplicado "${opt.id}" em ${question.id || '?'}.`);
        }
        if (normalizedLabels.has(labelNorm)) {
          errors.push(`Texto de alternativa duplicado "${opt.label}" em ${question.id || '?'}.`);
        }
        ids.add(idLower);
        normalizedLabels.add(labelNorm);
      }

      const correctId = String(question.correctAnswer || '').toLowerCase();
      if (!ids.has(correctId)) {
        errors.push(`Resposta correta "${question.correctAnswer}" ausente nas alternativas em ${question.id || '?'}.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
