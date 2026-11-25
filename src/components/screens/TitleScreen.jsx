import { useState } from 'react';
import { BookOpen, HelpCircle, Play, RotateCcw, Sparkles, Wand2, X } from 'lucide-react';
import HogwartsCastle from '../illustrations/HogwartsCastle.jsx';
import { HOGWARTS_HOUSES } from '../../data/story.js';
import { CHAPTERS } from '../../data/chapters.js';
import { getLevelInfo } from '../../services/progressionService.js';

export default function TitleScreen({
  progress,
  onStartNew,
  onContinue,
  onOpenHowToPlay,
}) {
  const [showSetup, setShowSetup] = useState(false);
  const [wizardName, setWizardName] = useState(progress.playerName || '');
  const [houseId, setHouseId] = useState(progress.houseId || 'grifinoria');

  const levelInfo = getLevelInfo(progress.xp || 0);
  const campaignCompleted = CHAPTERS.filter((c) => progress.completedChapters.includes(c.id)).length;
  const totalAnswered = progress.statistics?.totalAnswered || 0;

  const handleSubmitNew = (e) => {
    e.preventDefault();
    onStartNew(wizardName.trim() || 'Jovem Bruxo', houseId);
    setShowSetup(false);
  };

  return (
    <section className="title-hero animate-magic-pop">
      <div className="title-kicker">
        <Sparkles size={14} /> Jogo Educacional Dinâmico • Ensino Médio e Fundamental II
      </div>

      <h1 className="display-title title-main-heading">
        IMPEÇA O RETORNO DE VOLDEMORT
      </h1>

      <p className="title-subtitle narrative-text">
        A energia sombria está se multiplicando em segredo pelos corredores de Hogwarts.
        Domine <strong>Progressões Geométricas</strong>, <strong>Funções Exponenciais</strong>,{' '}
        <strong>Equações, Frações, Porcentagens e Logaritmos</strong> em missões com desafios inéditos e dificuldade adaptativa!
      </p>

      <div className="title-castle-wrap">
        <HogwartsCastle />
      </div>

      <div className="title-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowSetup(true)}
        >
          <Wand2 size={18} />
          {progress.hasStarted ? 'Iniciar nova jornada' : 'Iniciar jornada'}
        </button>

        <button
          type="button"
          className="btn btn-burgundy"
          onClick={onContinue}
          disabled={!progress.hasStarted}
          title={
            progress.hasStarted
              ? `Continuar como ${progress.playerName}`
              : 'Inicie uma jornada primeiro para salvar progresso'
          }
        >
          <Play size={18} />
          {progress.hasStarted
            ? progress.activeSession && !progress.activeSession.completed
              ? 'Continuar partida em andamento'
              : `Continuar (Nv. ${levelInfo.level} • ${campaignCompleted}/3 cap.)`
            : 'Continuar'}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onOpenHowToPlay}
        >
          <HelpCircle size={18} />
          Como jogar
        </button>
      </div>

      {progress.hasStarted && (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 14px',
            borderRadius: 999,
            background: 'rgba(212, 175, 55, 0.12)',
            border: '1px solid rgba(212, 175, 55, 0.3)',
            fontSize: '0.84rem',
            color: 'var(--gold-bright)',
            marginBottom: 8,
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <span>
            Bruxo salvo: <strong>{progress.playerName}</strong> • Nível {levelInfo.level} ({levelInfo.xp} XP)
          </span>
          <span>• {progress.score} pts</span>
          <span>• {totalAnswered} desafios resolvidos</span>
        </div>
      )}

      <div className="title-meta-grid">
        <div className="title-meta-item">
          <strong>
            <BookOpen size={15} /> Campanha de 3 Capítulos
          </strong>
          <p>Investigue a Biblioteca (PG), o Observatório (Exponenciais) e vença Voldemort na Batalha Final!</p>
        </div>
        <div className="title-meta-item">
          <strong>
            <Sparkles size={15} /> Desafios Sempre Inéditos
          </strong>
          <p>Banco híbrido com geradores matemáticos para Poções, DCAT, Câmara Secreta e Campanha.</p>
        </div>
        <div className="title-meta-item">
          <strong>
            <Wand2 size={15} /> Dificuldade Adaptativa e XP
          </strong>
          <p>O jogo acompanha seu ritmo (Fácil, Médio e Difícil), registra sua evolução e sugere reforços.</p>
        </div>
      </div>

      {/* Wizard Creation Modal */}
      {showSetup && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="setup-title" onClick={() => setShowSetup(false)}>
          <div className="modal-panel" style={{ maxWidth: 520, textAlign: 'left' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 id="setup-title" className="display-title" style={{ fontSize: '1.25rem' }}>
                Registro de Matrícula em Hogwarts
              </h2>
              <button type="button" className="hud-btn" onClick={() => setShowSetup(false)} aria-label="Fechar">
                <X size={18} />
              </button>
            </div>

            {progress.hasStarted && (
              <div className="hint-item" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <RotateCcw size={16} />
                <span>Iniciar uma nova jornada substituirá o progresso salvo de <strong>{progress.playerName}</strong>.</span>
              </div>
            )}

            <form onSubmit={handleSubmitNew} style={{ display: 'grid', gap: 16 }}>
              <div>
                <label htmlFor="wizard-name-input" style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  Qual é o seu nome, jovem bruxo(a)?
                </label>
                <input
                  id="wizard-name-input"
                  type="text"
                  className="text-input"
                  maxLength={28}
                  placeholder="Ex.: Clara, Lucas, Hermione..."
                  value={wizardName}
                  onChange={(e) => setWizardName(e.target.value)}
                  autoFocus
                />
              </div>

              <div>
                <span style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                  Escolha sua Casa de Hogwarts:
                </span>
                <div className="house-grid" role="radiogroup" aria-label="Casas de Hogwarts">
                  {HOGWARTS_HOUSES.map((house) => {
                    const selected = houseId === house.id;
                    return (
                      <button
                        key={house.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`house-option ${selected ? 'selected' : ''}`}
                        onClick={() => setHouseId(house.id)}
                      >
                        <span style={{ fontSize: '1.4rem' }} aria-hidden="true">{house.badge}</span>
                        <span>
                          <strong style={{ display: 'block', fontSize: '0.92rem' }}>{house.name}</strong>
                          <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{house.motto}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowSetup(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  <Wand2 size={17} /> Abrir Carta de Hogwarts
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
