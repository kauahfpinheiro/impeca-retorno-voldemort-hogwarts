import { Award, BarChart3, Crown, Eye, Map, RotateCcw, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievements.js';
import { HOGWARTS_HOUSES, VICTORY_EPILOGUE } from '../../data/story.js';
import { formatDuration, getHogwartsGrade } from '../../engine/scoring.js';
import { getLevelInfo } from '../../services/progressionService.js';
import HogwartsCastle from '../illustrations/HogwartsCastle.jsx';

export default function VictoryScreen({
  progress,
  onGoMap,
  onViewResults,
  onOpenStats,
  onResetAndTitle,
}) {
  const house = HOGWARTS_HOUSES.find((h) => h.id === progress.houseId) || HOGWARTS_HOUSES[0];
  const levelInfo = getLevelInfo(progress.xp || 0);

  const stats = progress.statistics || {};
  const totalAnswered = stats.totalAnswered || Object.keys(progress.challengeProgress || {}).length || 18;
  const firstTryTotal =
    stats.totalAnswered > 0
      ? stats.totalFirstTryCorrect
      : Object.values(progress.challengeProgress || {}).filter((r) => r.firstTry).length;

  const totalTime = Object.values(progress.chapterStats || {}).reduce(
    (sum, st) => sum + (st?.elapsedSeconds || 0),
    0
  );
  const overallAccuracy = Math.round((firstTryTotal / Math.max(1, totalAnswered)) * 100);
  const finalGrade = getHogwartsGrade(overallAccuracy);

  return (
    <section className="animate-magic-pop" style={{ maxWidth: 920, margin: '0 auto' }}>
      <div className="magic-card" style={{ textAlign: 'center', borderColor: 'var(--gold-bright)' }}>
        <div className="title-kicker" style={{ marginBottom: 10 }}>
          <Crown size={15} /> Vitória em Hogwarts • Nível {levelInfo.level}: {levelInfo.title}
        </div>

        <h1 className="display-title" style={{ fontSize: 'clamp(1.7rem, 3.8vw, 2.5rem)', marginBottom: 8 }}>
          {VICTORY_EPILOGUE.title}
        </h1>
        <p style={{ color: 'var(--gold-bright)', fontSize: '1.08rem', margin: '0 0 18px', fontWeight: 600 }}>
          Parabéns, {progress.playerName || 'Jovem Bruxo'} ({house.badge} {house.name})! {VICTORY_EPILOGUE.subtitle}
        </p>

        <div style={{ maxWidth: 700, margin: '0 auto 20px' }}>
          <HogwartsCastle />
        </div>

        <div className="parchment-panel" style={{ textAlign: 'left', marginBottom: 20 }}>
          <div className="parchment-label">
            <Sparkles size={14} /> Crônica Final do Salão Principal
          </div>
          {VICTORY_EPILOGUE.paragraphs.map((p, i) => (
            <p key={i} className="narrative-text" style={{ margin: i === 0 ? '4px 0 10px' : 0 }}>
              {p}
            </p>
          ))}
        </div>

        <div className="grade-crest" style={{ textAlign: 'left' }}>
          <div className="grade-letter">{finalGrade.code}</div>
          <div>
            <div style={{ fontWeight: 800, color: 'var(--gold-bright)', fontSize: '1.08rem' }}>
              Certificado N.O.M. de Matemática: {finalGrade.title}
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {finalGrade.description}
            </div>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-tile">
            <div className="stat-tile-value">{levelInfo.xp} XP</div>
            <div className="stat-tile-label">Nível {levelInfo.level} ({levelInfo.title})</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{progress.score}</div>
            <div className="stat-tile-label">Pontuação Total</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{overallAccuracy}%</div>
            <div className="stat-tile-label">Precisão ({firstTryTotal}/{totalAnswered} de 1ª)</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-value">{formatDuration(totalTime)}</div>
            <div className="stat-tile-label">Tempo em Missões</div>
          </div>
        </div>

        {/* Achievements Earned Summary */}
        <div style={{ textAlign: 'left', marginTop: 22 }}>
          <h2 className="display-title" style={{ fontSize: '1.15rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={19} /> Conquistas Obtidas ({progress.achievements.length}/{ACHIEVEMENTS.length})
          </h2>
          <div className="achievement-grid">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = progress.achievements.includes(ach.id);
              return (
                <div key={ach.id} className={`achievement-card ${unlocked ? '' : 'locked'}`}>
                  <div>
                    <div style={{ fontWeight: 700, color: unlocked ? '#f5db8c' : '#94a3b8', fontSize: '0.9rem' }}>
                      {unlocked ? '★ ' : '🔒 '}
                      {ach.title}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {ach.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Review & Navigation Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 26 }}>
          <button type="button" className="btn btn-primary" onClick={onGoMap}>
            <Map size={17} /> Explorar Mais Aulas no Mapa
          </button>
          {onOpenStats && (
            <button type="button" className="btn btn-secondary" onClick={onOpenStats}>
              <BarChart3 size={16} /> Diário de Evolução
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={() => onViewResults('ch3')}>
            <Eye size={16} /> Revisar Batalha Final
          </button>
          <button type="button" className="btn btn-ghost" onClick={onResetAndTitle}>
            <RotateCcw size={16} /> Tela Inicial
          </button>
        </div>
      </div>
    </section>
  );
}
