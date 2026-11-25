import { Award, BarChart3, BookOpen, Flame, Map, Sparkles, Star } from 'lucide-react';
import { HOGWARTS_HOUSES } from '../data/story.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { getLevelInfo } from '../services/progressionService.js';
import { DIFFICULTY_META } from '../services/adaptiveDifficultyService.js';

export default function TopBar({
  progress,
  screen,
  onGoMap,
  onGoTitle,
  onOpenGrimoire,
  onOpenStats,
  onOpenAchievements,
}) {
  const house = HOGWARTS_HOUSES.find((h) => h.id === progress.houseId) || HOGWARTS_HOUSES[0];
  const levelInfo = getLevelInfo(progress.xp || 0);
  const diffMeta =
    DIFFICULTY_META[progress.adaptiveState?.currentDifficulty] || DIFFICULTY_META.facil;

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button
          type="button"
          className="topbar-brand"
          onClick={screen === 'title' ? undefined : onGoTitle}
          aria-label="Voltar para a Tela Inicial"
        >
          <Sparkles size={20} color="#f5db8c" />
          <span>
            <span className="topbar-brand-title">IMPEÇA O RETORNO DE VOLDEMORT</span>
            <span className="topbar-brand-sub">
              {progress.hasStarted
                ? `${house.badge} ${progress.playerName || 'Jovem Bruxo'} • Nv. ${levelInfo.level} (${levelInfo.title})`
                : 'Aventura de Matemática — Ensino Médio'}
            </span>
          </span>
        </button>

        <nav className="topbar-actions" aria-label="Menu rápido do jogo">
          {progress.hasStarted && (
            <>
              <div
                className="hud-pill"
                title={`Experiência: ${levelInfo.xp} XP • Dificuldade adaptativa: ${diffMeta.label}`}
              >
                <Sparkles size={14} />
                <span>Nv.{levelInfo.level} • {levelInfo.xp} XP</span>
              </div>

              <div className="hud-pill" title="Pontuação acumulada">
                <Star size={14} />
                <span>{progress.score} pts</span>
              </div>

              {progress.streak >= 2 && (
                <div className="hud-pill" title="Sequência atual de acertos de primeira">
                  <Flame size={14} />
                  <span>{progress.streak}x</span>
                </div>
              )}

              {screen !== 'map' && screen !== 'title' && (
                <button type="button" className="hud-btn" onClick={onGoMap}>
                  <Map size={15} />
                  <span>Mapa</span>
                </button>
              )}
            </>
          )}

          <button type="button" className="hud-btn" onClick={onOpenGrimoire}>
            <BookOpen size={15} />
            <span>Grimório</span>
          </button>

          {progress.hasStarted && (
            <>
              <button type="button" className="hud-btn" onClick={onOpenStats}>
                <BarChart3 size={15} />
                <span>Evolução</span>
              </button>

              <button type="button" className="hud-btn" onClick={onOpenAchievements}>
                <Award size={15} />
                <span>Conquistas ({progress.achievements.length}/{ACHIEVEMENTS.length})</span>
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
