import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Map,
  RefreshCw,
  Swords,
} from 'lucide-react';
import { getChapterSummary } from '../../engine/gameReducer.js';
import { formatDuration, getHogwartsGrade } from '../../engine/scoring.js';
import { DIFFICULTY_META } from '../../services/adaptiveDifficultyService.js';

export default function ResultsScreen({
  chapterId,
  progress,
  onGoMap,
  onNextChapter,
  onReplayChapter,
  onOpenStats,
}) {
  const summary = getChapterSummary(progress, chapterId);
  const grade = getHogwartsGrade(summary.accuracy);
  const [showReview, setShowReview] = useState(false);

  const nextChapterId =
    chapterId === 'ch1' ? 'ch2' : chapterId === 'ch2' ? 'ch3' : null;

  const reviewedList =
    summary.questionsReviewed && summary.questionsReviewed.length > 0
      ? summary.questionsReviewed
      : summary.chapter.challenges;

  return (
    <section className="animate-magic-pop" style={{ maxWidth: 880, margin: '0 auto' }}>
      <div className="magic-card">
        <div className="skill-chip" style={{ marginBottom: 10 }}>
          <CheckCircle2 size={14} />{' '}
          {summary.chapter.kind === 'campaign'
            ? `Capítulo ${summary.chapter.number} Concluído!`
            : 'Expedição Concluída!'}
        </div>

        <h1 className="display-title" style={{ fontSize: 'clamp(1.5rem, 3.2vw, 2.15rem)' }}>
          Resultados: {summary.chapter.title}
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
          {summary.chapter.subtitle} • {summary.chapter.location}
        </p>

        <div className="grade-crest">
          <div className="grade-letter">{grade.code}</div>
          <div>
            <div style={{ fontWeight: 800, color: 'var(--gold-bright)', fontSize: '1.05rem' }}>
              Desempenho: {grade.title}
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {grade.description}
            </div>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-tile">
            <div className="stat-tile-value">+{summary.xpEarned || 0} XP</div>
            <div className="stat-tile-label">Experiência Mágica Ganha</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{summary.pointsEarned}</div>
            <div className="stat-tile-label">Pontos na Partida (incl. +{summary.bonus} bônus)</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">
              {summary.firstTryCount}/{summary.total}
            </div>
            <div className="stat-tile-label">Acertos de 1ª tentativa ({summary.accuracy}%)</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{formatDuration(summary.elapsedSeconds)}</div>
            <div className="stat-tile-label">Tempo ({summary.totalWrongAttempts} erro(s))</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
          {nextChapterId && (
            <button
              type="button"
              className={`btn ${nextChapterId === 'ch3' ? 'btn-burgundy' : 'btn-primary'}`}
              onClick={() => onNextChapter(nextChapterId, { forceNew: true })}
            >
              {nextChapterId === 'ch3' ? (
                <>
                  <Swords size={17} /> Ir para a Batalha Final (Cap. 3)
                </>
              ) : (
                <>
                  Avançar para o Capítulo 2 <ArrowRight size={17} />
                </>
              )}
            </button>
          )}

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onReplayChapter(chapterId, { forceNew: true })}
          >
            <RefreshCw size={16} /> Nova Partida (Desafios Inéditos)
          </button>

          <button type="button" className="btn btn-secondary" onClick={() => setShowReview((r) => !r)}>
            <BookOpen size={16} />
            {showReview ? 'Ocultar revisão' : 'Revisar desafios da partida'}
            {showReview ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {onOpenStats && (
            <button type="button" className="btn btn-secondary" onClick={onOpenStats}>
              <BarChart3 size={16} /> Diário de Evolução
            </button>
          )}

          <button type="button" className="btn btn-ghost" onClick={onGoMap}>
            <Map size={16} /> Mapa de Hogwarts
          </button>
        </div>

        {/* Review Accordion List */}
        {showReview && (
          <div style={{ marginTop: 22, display: 'grid', gap: 12 }}>
            <h2 className="display-title" style={{ fontSize: '1.15rem' }}>
              Revisão Matemática Desta Partida
            </h2>

            {reviewedList.map((ch, idx) => {
              const out = ch.outcome || progress.challengeProgress?.[ch.id];
              const diffLabel = DIFFICULTY_META[ch.difficulty]?.label || 'Fácil';
              return (
                <div
                  key={`${ch.id}-${idx}`}
                  style={{
                    background: 'rgba(8, 13, 27, 0.84)',
                    border: '1px solid rgba(212, 175, 55, 0.25)',
                    borderRadius: 12,
                    padding: '14px 16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                    <strong style={{ color: 'var(--gold-bright)' }}>
                      {idx + 1}. {ch.title} ({ch.category || ch.skillTag} • {diffLabel})
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: out?.firstTry ? '#86efac' : '#fde68a' }}>
                      {out?.firstTry
                        ? 'Acerto de 1ª tentativa'
                        : `Concluído (${out?.wrongAttempts || 0} erro(s) antes do acerto)`}
                    </span>
                  </div>
                  <p style={{ margin: '0 0 8px', fontSize: '0.92rem' }}>{ch.question}</p>
                  <div style={{ fontSize: '0.88rem', color: '#86efac', marginBottom: 6 }}>
                    <strong>Resposta correta:</strong> {ch.displayAnswer}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {(ch.resolution || []).map((line, i) => (
                      <div key={i}>• {line}</div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
