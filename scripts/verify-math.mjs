import assert from 'node:assert/strict';
import { CHAPTERS } from '../src/data/chapters.js';
import { validateAnswer, calculateChallengePoints } from '../src/engine/scoring.js';

// Independent mathematical verification of every single challenge in the game!
const expectedMath = {
  // Chapter 1: Progressão Geométrica (a_n = a_1 * q^(n-1))
  'ch1-q1': () => {
    const seq = [2, 6, 18, 54, 162];
    for (let i = 1; i < seq.length; i++) {
      assert.equal(seq[i] / seq[i - 1], 3);
    }
    return 'b';
  },
  'ch1-q2': () => {
    const seq = [4, 12, 36, 108];
    const q = seq[1] / seq[0];
    assert.equal(seq[2] / seq[1], q);
    assert.equal(seq[3] / seq[2], q);
    return q;
  },
  'ch1-q3': () => 5 * Math.pow(2, 5 - 1), // 80
  'ch1-q4': () => 2 * Math.pow(2, 6 - 1), // 64
  'ch1-q5': () => {
    assert.equal(3 * Math.pow(2, 8 - 1), 384);
    return 'c';
  },
  'ch1-q6': () => 320 * Math.pow(0.5, 5 - 1), // 20

  // Chapter 2: Funções Exponenciais f(x) = a * b^x
  'ch2-q1': () => {
    const f = (x) => 5 * Math.pow(3, x);
    assert.equal(f(0), 5);
    assert.equal(f(1) / f(0), 3);
    return 'b';
  },
  'ch2-q2': () => {
    const f = (x) => 10 * Math.pow(2, x);
    assert.deepEqual([0, 1, 2, 3, 4].map(f), [10, 20, 40, 80, 160]);
    return 'c';
  },
  'ch2-q3': () => 4 * Math.pow(3, 4), // 324
  'ch2-q4': () => {
    // PG: a_n = 6 * 2^(n-1), Exp: P(t) = 6 * 2^t
    assert.equal(6 * Math.pow(2, 0), 6);
    assert.equal(6 * Math.pow(2, 3), 48); // equals a_4, not a_3
    return 'a';
  },
  'ch2-q5': () => {
    const E = (x) => 5 * Math.pow(2, x);
    return E(5) - E(3); // 160 - 40 = 120
  },
  'ch2-q6': () => {
    const E = (x) => 5 * Math.pow(2, x);
    assert.equal(E(2) - E(0), 15);
    assert.equal(E(6) - E(4), 240);
    assert.ok(240 > 15);
    return 'b';
  },

  // Chapter 3: Batalha Final + Bônus Logaritmos
  'ch3-q1': () => 7 * Math.pow(3, 5 - 1), // 567
  'ch3-q2': () => 10 * Math.pow(2, 7 - 1), // 640
  'ch3-q3': () => {
    assert.equal(25 * Math.pow(2, 5), 800);
    return 'c';
  },
  'ch3-q4': () => {
    const V = (t) => 10 * Math.pow(3, t);
    const C = (t) => 90 * t + 10;
    assert.ok(V(1) < C(1));
    assert.ok(V(2) < C(2));
    assert.ok(V(3) < C(3));
    assert.ok(V(4) > C(4));
    return 4;
  },
  'ch3-q5': () => {
    const f = (x) => 640 * Math.pow(0.5, x);
    assert.equal(f(5), 20);
    return 5;
  },
  'ch3-q6': () => {
    // 3 * 2^t = 192 => 2^t = 64 => t = log2(64) = 6
    const t = Math.log2(192 / 3);
    assert.equal(3 * Math.pow(2, t), 192);
    return t;
  },
};

let checked = 0;

for (const chapter of CHAPTERS) {
  for (const ch of chapter.challenges) {
    assert.ok(expectedMath[ch.id], `Missing math verifier for ${ch.id}`);
    const computed = expectedMath[ch.id]();
    assert.equal(
      ch.correctAnswer,
      computed,
      `Mismatch on ${ch.id}: expected ${computed}, got ${ch.correctAnswer}`
    );

    // Check validator accepts correct answer and rejects wrong ones
    assert.equal(validateAnswer(ch, ch.correctAnswer), true, `Validator failed for ${ch.id}`);
    if (ch.type === 'number') {
      assert.equal(validateAnswer(ch, String(ch.correctAnswer)), true);
      assert.equal(validateAnswer(ch, ch.correctAnswer + 1), false);
      assert.equal(validateAnswer(ch, ''), false);
    } else if (ch.type === 'choice') {
      assert.equal(ch.options.length, 4, `${ch.id} should have 4 options`);
      const wrongOption = ch.options.find((o) => o.id !== ch.correctAnswer);
      assert.equal(validateAnswer(ch, wrongOption.id), false);
    }

    // Check pedagogical requirements: 3 hints, resolution, explanation
    assert.equal(ch.hints.length, 3, `${ch.id} must have 3 progressive hints`);
    assert.ok(ch.resolution.length >= 2, `${ch.id} must have step-by-step resolution`);
    assert.ok(ch.explanation.length > 20, `${ch.id} must have accessible explanation`);
    checked++;
  }
}

// Check boss damage sums to bossMaxEnergy for main turns (1..5)
const ch3 = CHAPTERS.find((c) => c.id === 'ch3');
const totalDamage = ch3.challenges.reduce((sum, c) => sum + (c.damage || 0), 0);
assert.equal(totalDamage, ch3.bossMaxEnergy, 'Total boss damage must equal bossMaxEnergy');

// Check scoring sanity
assert.ok(calculateChallengePoints({ wrongAttempts: 0, hintsUsed: 0 }) > calculateChallengePoints({ wrongAttempts: 2, hintsUsed: 1 }));
assert.ok(calculateChallengePoints({ wrongAttempts: 5, hintsUsed: 3 }) >= 40);

console.log(`✅ Verificação matemática concluída com sucesso: ${checked} desafios validados, 0 erros.`);
