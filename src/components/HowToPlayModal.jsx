import { BarChart3, Compass, HelpCircle, Lightbulb, Shield, Sparkles, Trophy, X } from 'lucide-react';

export default function HowToPlayModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="howto-title" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="howto-title" className="display-title" style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <HelpCircle size={22} /> Como Jogar
          </h2>
          <button type="button" className="hud-btn" onClick={onClose} aria-label="Fechar instruções">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gap: 14, color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <Compass size={22} color="#f5db8c" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>1. Campanha Principal + Expedições Dinâmicas</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.92rem' }}>
                Siga os <strong>3 Capítulos da Campanha</strong> (PG, Funções Exponenciais e Batalha Final com Logaritmos) ou treine nas <strong>Aulas de Hogwarts</strong> (Sala de Poções, DCAT e Câmara Secreta). Cada partida gera desafios inéditos sem repetição!
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Sparkles size={22} color="#86efac" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>2. Dificuldade Adaptativa Inteligente</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.92rem' }}>
                O feitiço se adapta ao seu ritmo entre <strong>Fácil (Aprendiz)</strong>, <strong>Médio (Auror)</strong> e <strong>Difícil (Ordem de Merlin)</strong>: sequências de acertos elevam o nível e desbloqueiam mais XP; se errar, o jogo suaviza o nível e oferece dicas!
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Lightbulb size={22} color="#fde047" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>3. Dicas Progressivas e Grimório</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.92rem' }}>
                Ao errar, você recebe explicações didáticas e até <strong>3 dicas progressivas</strong>, além de poder abrir o <strong>Grimório de Fórmulas</strong> a qualquer instante.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Shield size={22} color="#34d399" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>4. Batalha Final, XP e Diário de Evolução</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.92rem' }}>
                Acumule <strong>XP</strong> para subir de Nível Bruxo, conquiste as <strong>14 Conquistas</strong> e acompanhe quais matérias já dominou ou precisam de reforço no botão <strong>Evolução</strong> (<BarChart3 size={13} style={{ verticalAlign: 'middle' }} />).
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Trophy size={22} color="#f5db8c" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong style={{ color: 'var(--text-primary)' }}>5. Salvamento Automático</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.92rem' }}>
                Todo o seu progresso, nível, histórico e até partidas em andamento ficam salvos localmente no navegador.
              </p>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20, textAlign: 'right' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Pronto para começar!
          </button>
        </div>
      </div>
    </div>
  );
}
