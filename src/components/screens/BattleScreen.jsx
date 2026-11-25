import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Hourglass,
  Lightbulb,
  Shield,
  Sparkles,
  Swords,
  TrendingUp,
  Trophy,
  Wand2,
} from 'lucide-react';
import { getChapterById } from '../../data/chapters.js';
import { HOGWARTS_HOUSES } from '../../data/story.js';
import { validateAnswer } from '../../engine/scoring.js';
import { DIFFICULTY_META } from '../../services/adaptiveDifficultyService.js';
import VoldemortBoss from '../illustrations/VoldemortBoss.jsx';
import SequenceVisual from '../SequenceVisual.jsx';
import ExponentialChart from '../ExponentialChart.jsx';

export default function BattleScreen({
  progress,
  session,
  onWrongAttempt,
  onSolveChallenge,
  onAdvanceChallenge,
  onUpdateBattleVitality,
  onTickTime,
  onVictory,
  onOpenGrimoire,
}) {
  const chapter = getChapterById('ch3');
  const house = HOGWARTS_HOUSES.find((h) => h.id === progress.houseId) || HOGWARTS_HOUSES[0];
  const maxBossEnergy = chapter.bossMaxEnergy || 1000;

  const turnIndex = session?.currentIndex || 0;
  const totalTurns = session?.totalSlots || 6;
  const challenge = session?.questions?.[turnIndex] || chapter.challenges[0];

  const [bossEnergy, setBossEnergy] = useState(session?.bossEnergy ?? maxBossEnergy);
  const [playerShield, setPlayerShield] = useState(session?.playerShield ?? 100);
  const [bossState, setBossState] = useState('idle'); // 'idle' | 'hit' | 'attack'
  const [spellBeam, setSpellBeam] = useState(null); // null | 'player' | 'boss'
  const [combatLog, setCombatLog] = useState({
    tone: 'neutral',
    text: 'Voldemort concentra sua magia no Esconderijo das Trevas. Resolva os desafios dinâmicos para lançar seus feitiços!',
  });

  const [selectedOption, setSelectedOption] = useState('');
  const [numericInput, setNumericInput] = useState('');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [revealedHints, setRevealedHints] = useState(0);
  const [status, setStatus] = useState('answering'); // 'answering' | 'wrong' | 'correct'
  const [shakeKey, setShakeKey] = useState(0);
  const [lastAward, setLastAward] = useState(null);

  const questionStartRef = useRef(Date.now());

  useEffect(() => {
    if (typeof session?.bossEnergy === 'number') setBossEnergy(session.bossEnergy);
    if (typeof session?.playerShield === 'number') setPlayerShield(session.playerShield);
  }, [session?.sessionId]);

  useEffect(() => {
    setSelectedOption('');
    setNumericInput('');
    setWrongAttempts(0);
    setRevealedHints(0);
    setStatus('answering');
    setLastAward(null);
    questionStartRef.current = Date.now();
  }, [challenge?.id, turnIndex]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      onTickTime('ch3', 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [onTickTime]);

  if (!challenge) return null;

  const diffMeta = DIFFICULTY_META[challenge.difficulty] || DIFFICULTY_META.medio;

  const triggerSpellAnimation = (actor) => {
    setSpellBeam(actor);
    setBossState(actor === 'player' ? 'hit' : 'attack');
    window.setTimeout(() => {
      setSpellBeam(null);
      setBossState('idle');
    }, 680);
  };

  const handleCastSpell = (e) => {
    e.preventDefault();
    if (status === 'correct') return;

    const rawAnswer = challenge.type === 'choice' ? selectedOption : numericInput;
    if (String(rawAnswer).trim() === '') return;

    const isRight = validateAnswer(challenge, rawAnswer);

    if (isRight) {
      const responseSeconds = Math.max(1, Math.round((Date.now() - questionStartRef.current) / 1000));
      const isFinal = turnIndex >= totalTurns - 1;
      const dmg = challenge.damage || 0;
      const nextBoss = Math.max(0, bossEnergy - dmg);

      setBossEnergy(nextBoss);
      if (onUpdateBattleVitality) {
        onUpdateBattleVitality(nextBoss, playerShield);
      }

      const award = onSolveChallenge('ch3', challenge, {
        wrongAttempts,
        hintsUsed: revealedHints,
        userAnswer: rawAnswer,
        responseSeconds,
        isFinalChallengeOfRun: isFinal,
        bossEnergyAfter: nextBoss,
        playerShieldAfter: playerShield,
      });

      setLastAward(award);
      setStatus('correct');
      triggerSpellAnimation('player');

      if (challenge.isBonus) {
        setCombatLog({
          tone: 'gold',
          text: `${challenge.spellName} Selo logarítmico concluído! O portal do tempo foi trancado para sempre!`,
        });
      } else {
        setCombatLog({
          tone: 'gold',
          text: `${challenge.spellName} Impacto direto! A energia de Voldemort caiu em −${dmg} pts (restam ${nextBoss}).`,
        });
      }
    } else {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      setRevealedHints((prev) => Math.min(challenge.hints.length, Math.max(prev + 1, nextWrong)));
      setStatus('wrong');
      setShakeKey((k) => k + 1);
      triggerSpellAnimation('boss');

      const rawShield = playerShield - 25;
      const nextShield = rawShield <= 0 ? 30 : rawShield;
      setPlayerShield(nextShield);

      if (onUpdateBattleVitality) {
        onUpdateBattleVitality(bossEnergy, nextShield);
      }
      if (onWrongAttempt) {
        onWrongAttempt('ch3', challenge);
      }

      if (rawShield <= 0) {
        setCombatLog({
          tone: 'danger',
          text: 'Contra-ataque sombrio! Seu escudo rompeu, mas você invocou Protego Maxima (30% de escudo) e desbloqueou uma dica!',
        });
      } else {
        setCombatLog({
          tone: 'danger',
          text: `Voldemort revidou com um raio esmeralda! Seu escudo caiu para ${nextShield}%. Use a dica para contra-atacar!`,
        });
      }
    }
  };

  const handleNextTurn = () => {
    if (turnIndex < totalTurns - 1) {
      const nextIsBonus = turnIndex + 1 === totalTurns - 1;
      onAdvanceChallenge();
      if (nextIsBonus) {
        setCombatLog({
          tone: 'gold',
          text: 'Voldemort caiu de joelhos! Agora resolva o DESAFIO BÔNUS DE LOGARITMOS para selar o portal do tempo!',
        });
      } else {
        setCombatLog({
          tone: 'neutral',
          text: `Prepare-se para o Turno ${turnIndex + 2}! O duelo se adapta à sua força matemática!`,
        });
      }
    } else {
      onVictory();
    }
  };

  const bossPct = Math.round((bossEnergy / maxBossEnergy) * 100);
  const canSubmit =
    status !== 'correct' &&
    (challenge.type === 'choice' ? Boolean(selectedOption) : numericInput.trim().length > 0);

  return (
    <section className="battle-arena animate-magic-pop">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="skill-chip" style={{ background: 'rgba(6, 95, 70, 0.55)', borderColor: '#34d399', color: '#a7f3d0' }}>
              <Swords size={13} /> Capítulo 3 — Batalha Final
            </span>
            <span
              className="skill-chip"
              style={{
                background: 'rgba(15, 23, 42, 0.8)',
                borderColor: diffMeta.color,
                color: diffMeta.color,
              }}
            >
              Nível: {diffMeta.label}
            </span>
            {challenge.isBonus && (
              <span className="bonus-badge">
                <Hourglass size={13} /> Desafio Bônus • Logaritmos
              </span>
            )}
          </div>
          <h1 className="display-title" style={{ fontSize: 'clamp(1.25rem, 2.8vw, 1.75rem)', marginTop: 6 }}>
            Turno {turnIndex + 1}/{totalTurns}: {challenge.title}
          </h1>
        </div>

        <button type="button" className="hud-btn" onClick={onOpenGrimoire}>
          <BookOpen size={15} /> Grimório de Fórmulas
        </button>
      </div>

      {/* Arena Stage: Player vs Voldemort */}
      <div className="battle-stage">
        {spellBeam && (
          <div className="spell-beam-overlay" aria-hidden="true">
            <div className={`spell-beam ${spellBeam === 'player' ? 'player-cast' : 'boss-cast'}`} />
          </div>
        )}

        {/* Wizard HUD */}
        <div className="combatant-panel">
          <div className="combatant-name" style={{ color: 'var(--gold-bright)' }}>
            <Shield size={17} /> {house.badge} {progress.playerName || 'Jovem Bruxo'}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Escudo Protetor (Protego): <strong>{playerShield}%</strong>
          </div>
          <div className="energy-bar-shell" role="progressbar" aria-valuenow={playerShield} aria-valuemin={0} aria-valuemax={100} aria-label="Escudo do jogador">
            <div className="energy-bar-player" style={{ width: `${playerShield}%` }} />
          </div>
          <div style={{ fontSize: '0.8rem', color: '#fde68a', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Wand2 size={14} /> Feitiço pronto: <strong>{challenge.spellName}</strong>
          </div>
        </div>

        {/* Center Boss Artwork */}
        <VoldemortBoss bossState={bossState} energyRatio={bossEnergy / maxBossEnergy} />

        {/* Voldemort HUD */}
        <div className="combatant-panel">
          <div className="combatant-name" style={{ color: '#6ee7b7' }}>
            <Sparkles size={17} /> Lord Voldemort
          </div>
          <div style={{ fontSize: '0.82rem', color: '#a7f3d0' }}>
            Energia Sombria: <strong>{bossEnergy} / {maxBossEnergy}</strong> ({bossPct}%)
          </div>
          <div className="energy-bar-shell" role="progressbar" aria-valuenow={bossEnergy} aria-valuemin={0} aria-valuemax={maxBossEnergy} aria-label="Energia de Voldemort">
            <div className="energy-bar-boss" style={{ width: `${bossPct}%` }} />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {bossEnergy > 0
              ? `Dano deste feitiço: −${challenge.damage} pts`
              : 'Energia zerada! Sele o portal temporal!'}
          </div>
        </div>
      </div>

      {/* Live Combat Status Banner */}
      <div
        className={`battle-log-pill ${
          combatLog.tone === 'danger' ? 'player-hit' : combatLog.tone === 'gold' ? 'gold-hit' : ''
        }`}
        role="status"
      >
        {combatLog.text}
      </div>

      {/* Challenge Body */}
      <div className="parchment-panel" style={{ marginBottom: 16 }}>
        <div className="parchment-label">
          {challenge.isBonus
            ? 'Etapa Bônus — Relação Exponencial e Logaritmo'
            : `Combate • ${challenge.category || challenge.skillTag}`}
        </div>
        <p className="narrative-text" style={{ margin: 0 }}>
          {challenge.narrative}
        </p>
      </div>

      {challenge.visual?.type === 'sequence' && (
        <SequenceVisual
          terms={challenge.visual.terms}
          unknownIndex={challenge.visual.unknownIndex}
          ratioLabel={challenge.visual.ratioLabel}
          revealRatio={revealedHints >= 2 || status === 'correct'}
        />
      )}

      {(challenge.visual?.type === 'battle-chart' || challenge.visual?.type === 'chart') && (
        <ExponentialChart visual={challenge.visual} />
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

      <form
        key={shakeKey}
        onSubmit={handleCastSpell}
        className={`question-box ${status === 'wrong' ? 'animate-shake' : ''}`}
        style={{ borderColor: challenge.isBonus ? 'var(--gold-bright)' : 'rgba(52, 211, 153, 0.38)' }}
      >
        <p className="question-prompt">{challenge.question}</p>

        {challenge.type === 'choice' ? (
          <div className="options-list" role="radiogroup" aria-label="Alternativas do combate">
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
            <label htmlFor="battle-number-input" className="sr-only">
              Sua resposta numérica para lançar o feitiço
            </label>
            <input
              id="battle-number-input"
              type="text"
              inputMode="decimal"
              className="text-input numeric-input"
              placeholder={challenge.placeholder || 'Digite o valor'}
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

        {status !== 'correct' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
            <button type="submit" className="btn btn-primary" disabled={!canSubmit}>
              <Wand2 size={17} /> Lançar {challenge.spellName}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={revealedHints >= challenge.hints.length}
              onClick={() => setRevealedHints((prev) => Math.min(challenge.hints.length, prev + 1))}
            >
              <Lightbulb size={16} />
              {revealedHints >= challenge.hints.length
                ? 'Todas as dicas abertas'
                : `Pedir Dica (${revealedHints}/${challenge.hints.length})`}
            </button>
          </div>
        )}

        {revealedHints > 0 && status !== 'correct' && (
          <div className="hints-stack">
            {challenge.hints.slice(0, revealedHints).map((hint, idx) => (
              <div key={idx} className="hint-item">
                <strong>Dica {idx + 1}:</strong> {hint}
              </div>
            ))}
          </div>
        )}

        {status === 'wrong' && (
          <div className="feedback-box feedback-error" role="alert">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, marginBottom: 4 }}>
              <AlertTriangle size={18} /> Feitiço bloqueado!
            </div>
            <p style={{ margin: 0, fontSize: '0.93rem' }}>{challenge.wrongFeedback}</p>
          </div>
        )}

        {status === 'correct' && (
          <div className="feedback-box feedback-success" role="status">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '1.04rem' }}>
                <CheckCircle2 size={20} /> {challenge.spellName} Acertou em cheio! ({challenge.displayAnswer})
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

            {(lastAward?.leveledUp || lastAward?.difficultyShift === 'up') && (
              <div style={{ display: 'grid', gap: 6, marginBottom: 10 }}>
                {lastAward.leveledUp && (
                  <div className="clue-banner" style={{ marginTop: 0, borderStyle: 'solid' }}>
                    <Trophy size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    <strong>Subiu de Nível!</strong> Nível {lastAward.newLevelInfo.level}: {lastAward.newLevelInfo.title}!
                  </div>
                )}
                {lastAward.difficultyShift === 'up' && (
                  <div style={{ fontSize: '0.85rem', color: '#fde68a', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <TrendingUp size={15} /> Poder mágico elevado para <strong>{DIFFICULTY_META[lastAward.newDifficulty]?.label}</strong>!
                  </div>
                )}
              </div>
            )}

            <div
              style={{
                background: 'rgba(6, 20, 14, 0.5)',
                borderRadius: 10,
                padding: '12px 14px',
                marginBottom: 10,
                fontFamily: 'var(--font-mono)',
                fontSize: '0.88rem',
                color: '#ecfdf5',
              }}
            >
              <div style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, marginBottom: 4, color: '#86efac' }}>
                Resolução matemática:
              </div>
              {challenge.resolution.map((step, i) => (
                <div key={i}>• {step}</div>
              ))}
            </div>

            <p style={{ margin: '0 0 14px', fontSize: '0.94rem' }}>{challenge.explanation}</p>

            <button type="button" className="btn btn-primary" onClick={handleNextTurn}>
              {turnIndex < totalTurns - 1
                ? turnIndex + 1 === totalTurns - 1
                  ? 'Enfrentar Desafio Bônus de Logaritmos'
                  : 'Próximo Turno da Batalha'
                : 'Celebrar Vitória em Hogwarts!'}{' '}
              <ArrowRight size={17} />
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
