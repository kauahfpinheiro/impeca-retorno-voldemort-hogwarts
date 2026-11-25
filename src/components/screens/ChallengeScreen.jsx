import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  KeyRound,
  Lightbulb,
  Send,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { getChapterById } from '../../data/chapters.js';
import { validateAnswer } from '../../engine/scoring.js';
import { DIFFICULTY_META } from '../../services/adaptiveDifficultyService.js';
import SequenceVisual from '../SequenceVisual.jsx';
import ExponentialChart from '../ExponentialChart.jsx';

export default function ChallengeScreen({
  chapterId,
  session,
  onWrongAttempt,
  onSolveChallenge,
  onAdvanceChallenge,
  onTickTime,
  onFinishChapter,
  onOpenGrimoire,
}) {
  const chapter = getChapterById(chapterId);

  const currentIndex = session?.currentIndex || 0;
  const total = session?.totalSlots || chapter.questionCount || 6;
  const challenge = session?.questions?.[currentIndex] || chapter.challenges[0];

  const [selectedOption, setSelectedOption] = useState('');
  const [numericInput, setNumericInput] = useState('');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [status, setStatus] = useState('answering'); // 'answering' | 'wrong' | 'correct'
  const [shakeKey, setShakeKey] = useState(0);
  const [lastAward, setLastAward] = useState(null);
  const [wrongShiftNote, setWrongShiftNote] = useState(null);

  const questionStartRef = useRef(Date.now());

  useEffect(() => {
    setSelectedOption('');
    setNumericInput('');
    setWrongAttempts(0);
    setRevealedHints(0);
    setStatus('answering');
    setLastAward(null);
    setWrongShiftNote(null);
    questionStartRef.current = Date.now();
  }, [challenge?.id, currentIndex]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      onTickTime(chapterId, 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [chapterId, onTickTime]);

  if (!challenge) return null;

  const diffMeta = DIFFICULTY_META[challenge.difficulty] || DIFFICULTY_META.facil;

  const handleConfirm = (e) => {
    e.preventDefault();
    if (status === 'correct') return;

    const rawAnswer = challenge.type === 'choice' ? selectedOption : numericInput;
    if (String(rawAnswer).trim() === '') return;

    const isRight = validateAnswer(challenge, rawAnswer);

    if (isRight) {
      const responseSeconds = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
      const isFinal = currentIndex >= total - 1;
      const award = onSolveChallenge(chapterId, challenge, {
        wrongAttempts,
        hintsUsed: revealedHints,
        userAnswer: rawAnswer,
        responseSeconds,
        isFinalChallengeOfRun: isFinal,
      });
      setLastAward(award);
      setStatus('correct');
    } else {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      setRevealedHints((prev) => Math.min(challenge.hints.length, Math.max(prev + 1, nextWrong)));
      setStatus('wrong');
      setShakeKey((k) => k + 1);

      if (onWrongAttempt) {
        const res = onWrongAttempt(chapterId, challenge);
        if (res?.difficultyShift === 'down') {
          setWrongShiftNote('O feitiço se ajustou ao seu ritmo: o próximo desafio será calibrado para consolidar sua base!');
        }
      }
    }
  };

  const handleRequestHint = () => {
    if (revealedHints < challenge.hints.length) {
      setRevealedHints((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < total - 1) {
      onAdvanceChallenge();
    } else {
      onFinishChapter(chapterId);
    }
  };

  const progressPercent = Math.round(((currentIndex + (status === 'correct' ? 1 : 0)) / total) * 100);
  const canSubmit =
    status !== 'correct' &&
    (challenge.type === 'choice' ? Boolean(selectedOption) : numericInput.trim().length > 0);

  return (
    <section className="challenge-layout animate-magic-pop">
      {/* Header Progress Card */}
      <div className="magic-card" style={{ padding: '18px 22px' }}>
        <div className="challenge-top-meta">
          <div>
            <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--gold-main)', fontWeight: 700 }}>
              {chapter.kind === 'campaign' ? `Capítulo ${chapter.number}` : 'Expedição de Hogwarts'} — {chapter.title}
            </div>
            <h1 className="display-title" style={{ fontSize: '1.32rem', marginTop: 2 }}>
              Desafio {currentIndex + 1} de {total}: {challenge.title}
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              className="skill-chip"
              style={{
                background: 'rgba(15, 23, 42, 0.78)',
                borderColor: diffMeta.color,
                color: diffMeta.color,
              }}
              title="Nível de dificuldade adaptativa deste desafio"
            >
              Nível: {diffMeta.label}
            </span>
            <span className="skill-chip">
              <Sparkles size={13} /> {challenge.category || challenge.skillTag}
            </span>
            <span
              className="skill-chip"
              style={{
                background: 'rgba(255,255,255,0.05)',
                borderColor: 'rgba(212,175,55,0.28)',
                color: 'var(--text-secondary)',
                fontWeight: 600,
              }}
            >
              {challenge.source === 'generated' ? 'Pergaminho Dinâmico' : 'Tomo de Hogwarts'}
            </span>
            <button type="button" className="hud-btn" onClick={onOpenGrimoire}>
              <BookOpen size={14} /> Consultar Fórmulas
            </button>
          </div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {/* Main Challenge Card */}
      <div className="magic-card">
        {/* Narrative Parchment Context */}
        <div className="parchment-panel" style={{ marginBottom: 18 }}>
          <div className="parchment-label">
            {chapter.location} • {challenge.skillTag || challenge.subcategory}
          </div>
          <p className="narrative-text" style={{ margin: 0 }}>
            {challenge.narrative}
          </p>
        </div>

        {/* Visual Pedagogical Components */}
        {challenge.visual?.type === 'sequence' && (
          <SequenceVisual
            terms={challenge.visual.terms}
            unknownIndex={challenge.visual.unknownIndex}
            ratioLabel={challenge.visual.ratioLabel}
            revealRatio={revealedHints >= 2 || status === 'correct'}
          />
        )}

        {challenge.visual?.type === 'table' && (
          <div className="magic-table-wrap">
            <table className="magic-table">
              <thead>
                <tr>
                  {challenge.visual.headers.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {challenge.visual.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} style={ci === 0 ? { fontWeight: 700, color: 'var(--gold-bright)' } : undefined}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {challenge.visual?.type === 'chart' && <ExponentialChart visual={challenge.visual} />}

        {/* Math Question & Answer Form */}
        <form
          key={shakeKey}
          onSubmit={handleConfirm}
          className={`question-box ${status === 'wrong' ? 'animate-shake' : ''}`}
        >
          <p className="question-prompt">{challenge.question}</p>

          {challenge.type === 'choice' ? (
            <div className="options-list" role="radiogroup" aria-label="Alternativas de resposta">
              {challenge.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                const showCorrect = status === 'correct' && opt.id === challenge.correctAnswer;
                const showWrong = status === 'wrong' && isSelected && opt.id !== challenge.correctAnswer;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={status === 'correct'}
                    className={`option-btn ${isSelected ? 'selected' : ''} ${showCorrect ? 'correct' : ''} ${showWrong ? 'wrong' : ''}`}
                    onClick={() => {
                      setSelectedOption(opt.id);
                      if (status === 'wrong') setStatus('answering');
                    }}
                  >
                    <span className="option-letter">{opt.id.toUpperCase()}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="numeric-form-row">
              <label htmlFor="math-number-input" className="sr-only">
                Sua resposta numérica
              </label>
              <input
                id="math-number-input"
                type="text"
                inputMode="decimal"
                className="text-input numeric-input"
                placeholder={challenge.placeholder || 'Digite o número'}
                value={numericInput}
                disabled={status === 'correct'}
                onChange={(e) => {
                  setNumericInput(e.target.value);
                  if (status === 'wrong') setStatus('answering');
                }}
                autoComplete="off"
              />
              {challenge.unit && (
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{challenge.unit}</span>
              )}
            </div>
          )}

          {/* Action Buttons */}
          {status !== 'correct' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
              <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
                <Send size={16} /> Confirmar resposta
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                disabled={revealedHints >= challenge.hints.length}
                onClick={handleRequestHint}
              >
                <Lightbulb size={16} />
                {revealedHints >= challenge.hints.length
                  ? 'Todas as dicas abertas'
                  : `Pedir Dica (${revealedHints}/${challenge.hints.length})`}
              </button>
            </div>
          )}

          {/* Progressive Hints Stack */}
          {revealedHints > 0 && status !== 'correct' && (
            <div className="hints-stack" role="region" aria-label="Dicas progressivas">
              {challenge.hints.slice(0, revealedHints).map((hint, idx) => (
                <div key={idx} className="hint-item">
                  <strong>Dica {idx + 1}:</strong> {hint}
                </div>
              ))}
            </div>
          )}

          {/* Error Feedback */}
          {status === 'wrong' && (
            <div className="feedback-box feedback-error" role="alert">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 6 }}>
                <AlertTriangle size={18} /> Resposta incorreta — observe o raciocínio e tente novamente!
              </div>
              <p style={{ margin: 0, fontSize: '0.94rem' }}>{challenge.wrongFeedback}</p>
              {wrongShiftNote && (
                <p style={{ margin: '8px 0 0', fontSize: '0.84rem', color: '#fde68a' }}>
                  ✨ {wrongShiftNote}
                </p>
              )}
            </div>
          )}

          {/* Success Feedback & Pedagogical Resolution */}
          {status === 'correct' && (
            <div className="feedback-box feedback-success" role="status">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '1.04rem' }}>
                  <CheckCircle2 size={20} /> Feitiço confirmado! Resposta: {challenge.displayAnswer}
                </span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {lastAward?.xpAwarded > 0 && (
                    <span className="hud-pill">+{lastAward.xpAwarded} XP</span>
                  )}
                  {lastAward?.pointsAwarded > 0 && (
                    <span className="hud-pill">+{lastAward.pointsAwarded} pts</span>
                  )}
                </div>
              </div>

              {/* Adaptive / Level-up / Mastery Celebration Pills */}
              {(lastAward?.leveledUp || lastAward?.difficultyShift === 'up' || lastAward?.newlyMasteredCategory) && (
                <div style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
                  {lastAward.leveledUp && (
                    <div className="clue-banner" style={{ marginTop: 0, borderStyle: 'solid' }}>
                      <Trophy size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                      <strong>Evolução de Nível!</strong> Você alcançou o Nível {lastAward.newLevelInfo.level}:{' '}
                      {lastAward.newLevelInfo.title}!
                    </div>
                  )}
                  {lastAward.newlyMasteredCategory && (
                    <div className="clue-banner" style={{ marginTop: 0 }}>
                      <Flame size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                      <strong>Matéria Dominada:</strong> {lastAward.newlyMasteredCategory} (+100 XP de bônus!)
                    </div>
                  )}
                  {lastAward.difficultyShift === 'up' && (
                    <div style={{ fontSize: '0.85rem', color: '#fde68a', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <TrendingUp size={15} /> Sequência excelente! Dificuldade adaptativa elevada para{' '}
                      <strong>{DIFFICULTY_META[lastAward.newDifficulty]?.label}</strong>!
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  background: 'rgba(6, 20, 14, 0.48)',
                  borderRadius: 10,
                  padding: '12px 14px',
                  marginBottom: 10,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.88rem',
                  color: '#ecfdf5',
                }}
              >
                <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, marginBottom: 4, color: '#86efac' }}>
                  Resolução passo a passo:
                </div>
                {challenge.resolution.map((step, i) => (
                  <div key={i}>• {step}</div>
                ))}
              </div>

              <p style={{ margin: '0 0 10px', fontSize: '0.94rem' }}>{challenge.explanation}</p>

              {challenge.clueUnlocked && (
                <div className="clue-banner">
                  <KeyRound size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  {challenge.clueUnlocked}
                </div>
              )}

              <div style={{ marginTop: 16 }}>
                <button type="button" className="btn btn-primary" onClick={handleNext}>
                  {currentIndex < total - 1
                    ? 'Avançar para o próximo desafio'
                    : `Concluir ${chapter.kind === 'campaign' ? `Capítulo ${chapter.number}` : 'Missão'}`}{' '}
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
