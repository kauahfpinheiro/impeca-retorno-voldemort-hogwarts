import {
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  Crown,
  Eye,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
  Swords,
  Wand2,
} from 'lucide-react';
import { CHAPTERS, HOGWARTS_EXPEDITIONS, getChapterById } from '../../data/chapters.js';
import { getChapterSummary } from '../../engine/gameReducer.js';
import { DIFFICULTY_META } from '../../services/adaptiveDifficultyService.js';
import { getLevelInfo } from '../../services/progressionService.js';
import { ChapterIllustration } from '../illustrations/ChapterBackdrops.jsx';

export default function MapScreen({
  progress,
  onSelectChapter,
  onResumeSession,
  onViewResults,
  onOpenVictory,
  onOpenStats,
  onReplayIntro,
}) {
  const allCampaignCompleted = CHAPTERS.every((c) => progress.completedChapters.includes(c.id));
  const campaignCompletedCount = CHAPTERS.filter((c) => progress.completedChapters.includes(c.id)).length;
  const campaignPct = Math.round((campaignCompletedCount / CHAPTERS.length) * 100);

  const levelInfo = getLevelInfo(progress.xp || 0);
  const diffMeta =
    DIFFICULTY_META[progress.adaptiveState?.currentDifficulty] || DIFFICULTY_META.facil;

  const activeSession =
    progress.activeSession && !progress.activeSession.completed ? progress.activeSession : null;
  const activeMission = activeSession ? getChapterById(activeSession.missionId) : null;

  const renderMissionCard = (chapter) => {
    const isUnlocked = progress.unlockedChapters.includes(chapter.id);
    const isCompleted = progress.completedChapters.includes(chapter.id);
    const summary = getChapterSummary(progress, chapter.id);
    const hasActiveHere = activeSession?.missionId === chapter.id;
    const pct = hasActiveHere
      ? Math.round((activeSession.outcomes.length / activeSession.totalSlots) * 100)
      : isCompleted
        ? 100
        : Math.round((summary.solvedCount / summary.total) * 100);

    return (
      <article
        key={chapter.id}
        className={`chapter-card ${!isUnlocked ? 'locked' : ''} ${isCompleted ? 'completed' : ''}`}
      >
        <div className="chapter-banner">
          <ChapterIllustration type={chapter.theme} height={142} />
          {isCompleted ? (
            <span className="chapter-status-badge badge-completed">
              <CheckCircle2 size={14} /> Concluído ({summary.runsCount || 1}x)
            </span>
          ) : isUnlocked ? (
            <span className="chapter-status-badge badge-unlocked">
              <Sparkles size={14} /> Disponível
            </span>
          ) : (
            <span className="chapter-status-badge badge-locked">
              <Lock size={14} /> Bloqueado
            </span>
          )}
        </div>

        <div className="chapter-body">
          <div>
            <div style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--gold-main)', fontWeight: 700 }}>
              {chapter.kind === 'campaign' ? `Capítulo ${chapter.number}` : 'Expedição Dinâmica'} • {chapter.location}
            </div>
            <h2 className="display-title" style={{ fontSize: '1.16rem', marginTop: 4 }}>
              {chapter.title}
            </h2>
            <div style={{ fontSize: '0.88rem', color: '#f5db8c', fontWeight: 600 }}>
              {chapter.subtitle}
            </div>
          </div>

          <p style={{ margin: 0, fontSize: '0.89rem', color: 'var(--text-secondary)' }}>
            {chapter.description}
          </p>

          <ul className="chapter-topics">
            {chapter.topics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>

          <div style={{ marginTop: 'auto', paddingTop: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.79rem', color: 'var(--text-muted)', marginBottom: 6 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Clock size={13} /> {chapter.durationEstimate}
              </span>
              <span style={{ color: 'var(--gold-bright)', fontWeight: 700 }}>
                {summary.bestAccuracy > 0 ? `Melhor: ${summary.bestAccuracy}%` : `+${chapter.xpReward} XP`}
              </span>
            </div>
            <div className="progress-track" style={{ marginBottom: 14 }}>
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>

            {!isUnlocked ? (
              <button type="button" className="btn btn-ghost" style={{ width: '100%' }} disabled>
                <Lock size={16} /> Conclua o Capítulo {chapter.number - 1} para liberar
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                {hasActiveHere ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={onResumeSession}
                  >
                    <Play size={16} /> Retomar ({activeSession.outcomes.length + 1}/{activeSession.totalSlots})
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`btn ${chapter.id === 'ch3' ? 'btn-burgundy' : 'btn-primary'}`}
                    style={{ flex: 1 }}
                    onClick={() => onSelectChapter(chapter.id)}
                  >
                    {chapter.id === 'ch3' ? (
                      <Swords size={16} />
                    ) : isCompleted ? (
                      <RefreshCw size={15} />
                    ) : (
                      <Play size={16} />
                    )}
                    {isCompleted
                      ? 'Nova Partida (Inédita)'
                      : chapter.id === 'ch3'
                        ? 'Entrar na Batalha'
                        : 'Iniciar Missão'}
                  </button>
                )}

                {isCompleted && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '10px 12px' }}
                    onClick={() => onViewResults(chapter.id)}
                    title="Ver últimos resultados e revisar desafios"
                  >
                    <Eye size={16} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section className="animate-magic-pop">
      {/* Header Banner */}
      <div className="magic-card" style={{ marginBottom: 20 }}>
        <div className="map-header" style={{ marginBottom: 10 }}>
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <span className="skill-chip">
                <Compass size={14} /> Mapa de Hogwarts
              </span>
              <span
                className="skill-chip"
                style={{
                  background: 'rgba(15, 23, 42, 0.78)',
                  borderColor: diffMeta.color,
                  color: diffMeta.color,
                }}
              >
                <Wand2 size={13} /> Dificuldade Adaptativa: {diffMeta.label} ({diffMeta.wizardRank})
              </span>
            </div>
            <h1 className="display-title" style={{ fontSize: 'clamp(1.45rem, 3vw, 2.05rem)' }}>
              Escolha Sua Próxima Missão
            </h1>
            <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)', maxWidth: 680 }}>
              Cada nova partida sorteia e gera desafios diferentes adaptados ao seu desempenho!
              Avance na Campanha Principal ou pratique nas Aulas e Expedições de Hogwarts.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
            <div style={{ fontSize: '0.86rem', color: 'var(--gold-bright)', fontWeight: 700 }}>
              Nível {levelInfo.level}: {levelInfo.title} ({levelInfo.xp} XP)
            </div>
            <div className="progress-track" style={{ width: 230 }} title="Progresso da Campanha Principal">
              <div className="progress-fill" style={{ width: `${Math.max(campaignPct, levelInfo.progressPercent)}%` }} />
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="hud-btn" onClick={onOpenStats}>
                <BarChart3 size={14} /> Meu Desempenho
              </button>
              <button type="button" className="hud-btn" onClick={onReplayIntro}>
                Rever Prólogo
              </button>
              {allCampaignCompleted && (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ padding: '7px 14px', fontSize: '0.84rem' }}
                  onClick={onOpenVictory}
                >
                  <Crown size={15} /> Ver Tela de Vitória
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Resume interrupted session prompt */}
        {activeSession && activeMission && (
          <div
            style={{
              marginTop: 14,
              padding: '12px 16px',
              borderRadius: 12,
              background: 'rgba(212, 175, 55, 0.14)',
              border: '1px solid var(--gold-bright)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <strong style={{ color: 'var(--gold-bright)' }}>
                Partida salva em andamento: {activeMission.title}
              </strong>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Desafio {activeSession.outcomes.length + 1} de {activeSession.totalSlots} pronto para continuar de onde você parou.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.88rem' }} onClick={onResumeSession}>
                <Play size={15} /> Retomar Agora
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '8px 14px', fontSize: '0.84rem' }}
                onClick={() => onSelectChapter(activeMission.id, { forceNew: true })}
              >
                <RefreshCw size={14} /> Reiniciar com novas questões
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Section 1: Main Story Campaign */}
      <h2 className="display-title" style={{ fontSize: '1.22rem', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Swords size={19} color="#f5db8c" /> Campanha Principal — Impeça o Retorno de Voldemort
      </h2>
      <div className="map-grid" style={{ marginBottom: 28 }}>
        {CHAPTERS.map(renderMissionCard)}
      </div>

      {/* Section 2: Hogwarts Classes & Dynamic Expeditions */}
      <h2 className="display-title" style={{ fontSize: '1.22rem', margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Wand2 size={19} color="#f5db8c" /> Aulas e Expedições em Hogwarts — Desafios Gerados
      </h2>
      <p style={{ margin: '0 0 14px', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
        Treine fundamentos e desafios avançados a qualquer momento — cada partida cria novos exercícios adaptados ao seu nível!
      </p>
      <div className="map-grid">
        {HOGWARTS_EXPEDITIONS.map(renderMissionCard)}
      </div>
    </section>
  );
}
