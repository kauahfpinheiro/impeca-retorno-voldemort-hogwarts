import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Compass,
  Flame,
  Sparkles,
  TrendingUp,
  Trophy,
  Wand2,
  X,
} from 'lucide-react';
import { DIFFICULTY_META } from '../services/adaptiveDifficultyService.js';
import { getLevelInfo } from '../services/progressionService.js';
import { getLearningInsights } from '../services/statisticsService.js';
import { HOGWARTS_HOUSES } from '../data/story.js';

export default function StatsModal({ isOpen, progress, onClose, onPracticeCategory }) {
  if (!isOpen) return null;

  const house = HOGWARTS_HOUSES.find((h) => h.id === progress.houseId) || HOGWARTS_HOUSES[0];
  const levelInfo = getLevelInfo(progress.xp || 0);
  const insights = getLearningInsights(progress.statistics);
  const currentDiff =
    DIFFICULTY_META[progress.adaptiveState?.currentDifficulty] || DIFFICULTY_META.facil;

  const practicedCategories = insights.categoriesBreakdown.filter((c) => c.answered > 0);
  const unpracticedCategories = insights.categoriesBreakdown.filter((c) => c.answered === 0);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-panel"
        style={{ maxWidth: 780 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <h2
              id="stats-modal-title"
              className="display-title"
              style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <BarChart3 size={22} /> Diário de Evolução em Hogwarts
            </h2>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              {house.badge} {progress.playerName || 'Jovem Bruxo'} • Nível {levelInfo.level}:{' '}
              <strong style={{ color: 'var(--gold-bright)' }}>{levelInfo.title}</strong>
            </div>
          </div>
          <button type="button" className="hud-btn" onClick={onClose} aria-label="Fechar estatísticas">
            <X size={18} />
          </button>
        </div>

        {/* Wizard XP Progress Bar */}
        <div
          style={{
            background: 'rgba(212, 175, 55, 0.1)',
            border: '1px solid rgba(212, 175, 55, 0.32)',
            borderRadius: 12,
            padding: '12px 16px',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: '0.88rem', marginBottom: 6 }}>
            <span>
              <Sparkles size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Experiência Mágica: <strong style={{ color: 'var(--gold-bright)' }}>{levelInfo.xp} XP</strong>
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>
              {levelInfo.nextCeiling
                ? `Faltam ${levelInfo.xpToNext} XP para o Nível ${levelInfo.level + 1}`
                : 'Nível Máximo Alcançado!'}
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${levelInfo.progressPercent}%` }} />
          </div>
        </div>

        {/* Summary Tiles */}
        <div className="stats-grid" style={{ marginTop: 0 }}>
          <div className="stat-tile">
            <div className="stat-tile-value">{insights.overallAccuracy}%</div>
            <div className="stat-tile-label">
              Taxa Geral ({insights.totalFirstTryCorrect}/{insights.totalAnswered})
            </div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value" style={{ color: currentDiff.color }}>
              {currentDiff.label}
            </div>
            <div className="stat-tile-label">Dificuldade Atual ({currentDiff.wizardRank})</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{insights.totalMatches}</div>
            <div className="stat-tile-label">Partidas Concluídas</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">
              <Flame size={18} style={{ verticalAlign: 'middle', marginRight: 3 }} />
              {progress.bestStreak || 0}x
            </div>
            <div className="stat-tile-label">Maior Sequência</div>
          </div>
        </div>

        {/* Recommendations: Struggling & Mastered Categories */}
        {(insights.strugglingCategories.length > 0 || insights.masteredCategories.length > 0) && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, marginBottom: 18 }}>
            {insights.strugglingCategories.length > 0 && (
              <div
                style={{
                  background: 'rgba(180, 125, 22, 0.14)',
                  border: '1px solid rgba(234, 179, 8, 0.4)',
                  borderRadius: 12,
                  padding: '12px 14px',
                }}
              >
                <div style={{ fontWeight: 700, color: '#fef08a', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <AlertCircle size={16} /> Assuntos que precisam de reforço
                </div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {insights.strugglingCategories.map((item) => (
                    <div key={item.category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
                      <span>
                        {item.category} <strong style={{ color: '#fde047' }}>({item.accuracy}%)</strong>
                      </span>
                      {onPracticeCategory && (
                        <button
                          type="button"
                          className="hud-btn"
                          style={{ padding: '4px 9px', fontSize: '0.76rem' }}
                          onClick={() => {
                            onClose();
                            onPracticeCategory(item.recommendedMissionId, item.category);
                          }}
                        >
                          <Wand2 size={12} /> Praticar
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {insights.masteredCategories.length > 0 && (
              <div
                style={{
                  background: 'rgba(20, 83, 45, 0.28)',
                  border: '1px solid rgba(74, 222, 128, 0.4)',
                  borderRadius: 12,
                  padding: '12px 14px',
                }}
              >
                <div style={{ fontWeight: 700, color: '#86efac', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <Trophy size={16} /> Categorias Dominadas ({insights.masteredCategories.length})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {insights.masteredCategories.map((item) => (
                    <span
                      key={item.category}
                      style={{
                        padding: '3px 9px',
                        borderRadius: 999,
                        background: 'rgba(74, 222, 128, 0.15)',
                        border: '1px solid rgba(74, 222, 128, 0.4)',
                        color: '#dcfce7',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}
                    >
                      ★ {item.category} ({item.accuracy}%)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Performance by Difficulty */}
        <div style={{ marginBottom: 18 }}>
          <h3 className="display-title" style={{ fontSize: '1rem', marginBottom: 8 }}>
            Desempenho por Nível de Dificuldade
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
            {insights.difficultyBreakdown.map((d) => {
              const meta = DIFFICULTY_META[d.difficulty];
              return (
                <div
                  key={d.difficulty}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(212,175,55,0.22)',
                    borderRadius: 10,
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 700 }}>
                    <span style={{ color: meta.color }}>{meta.label}</span>
                    <span>{d.answered > 0 ? `${d.accuracy}%` : '—'}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {d.answered} resolvida(s) • {d.firstTryCorrect} de 1ª
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Performance by Math Category */}
        <div style={{ marginBottom: 18 }}>
          <h3 className="display-title" style={{ fontSize: '1rem', marginBottom: 8 }}>
            Domínio por Assunto Matemático
          </h3>
          {practicedCategories.length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
              Resolva seus primeiros desafios em Hogwarts para registrar seu domínio por matéria!
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {practicedCategories.map((cat) => (
                <div
                  key={cat.category}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(212,175,55,0.2)',
                    borderRadius: 10,
                    padding: '9px 12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: '0.86rem', marginBottom: 5 }}>
                    <strong>
                      {cat.status === 'dominado' && <CheckCircle2 size={14} color="#4ade80" style={{ verticalAlign: 'middle', marginRight: 5 }} />}
                      {cat.category}
                    </strong>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                      {cat.firstTryCorrect}/{cat.answered} acertos de 1ª ({cat.accuracy}%)
                    </span>
                  </div>
                  <div className="progress-track" style={{ height: 7 }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${cat.accuracy}%`,
                        background:
                          cat.status === 'dominado'
                            ? 'linear-gradient(90deg, #16a34a, #4ade80)'
                            : cat.status === 'reforco'
                              ? 'linear-gradient(90deg, #b91c1c, #eab308)'
                              : undefined,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {unpracticedCategories.length > 0 && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
              <Compass size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Ainda não explorados: {unpracticedCategories.map((c) => c.category).join(' • ')}
            </div>
          )}
        </div>

        {/* Evolution across matches */}
        {insights.matchHistory.length > 0 && (
          <div>
            <h3 className="display-title" style={{ fontSize: '1rem', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <TrendingUp size={17} /> Evolução nas Últimas Partidas
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${Math.min(insights.matchHistory.length, 8)}, minmax(56px, 1fr))`,
                gap: 8,
                alignItems: 'end',
                background: 'rgba(6, 10, 22, 0.72)',
                border: '1px solid rgba(212, 175, 55, 0.24)',
                borderRadius: 12,
                padding: '14px 12px 10px',
              }}
            >
              {insights.matchHistory.slice(-8).map((m) => (
                <div key={m.matchNumber} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--gold-bright)', fontWeight: 700, marginBottom: 4 }}>
                    {m.accuracy}%
                  </div>
                  <div
                    style={{
                      height: 64,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      title={`${m.missionTitle}: ${m.accuracy}% (+${m.xpEarned} XP)`}
                      style={{
                        width: '68%',
                        height: `${Math.max(12, Math.round((m.accuracy / 100) * 64))}px`,
                        borderRadius: '6px 6px 2px 2px',
                        background: 'linear-gradient(180deg, #f5db8c 0%, #b88c24 100%)',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    #{m.matchNumber}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: 18, textAlign: 'right' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Continuar Aventura
          </button>
        </div>
      </div>
    </div>
  );
}
