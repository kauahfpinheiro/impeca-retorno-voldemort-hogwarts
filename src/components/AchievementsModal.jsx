import { Award, BookOpen, Compass, Crown, Flame, Hourglass, Lock, ScrollText, Shield, Sparkles, X } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements.js';

function AchievementIcon({ icon, unlocked }) {
  const color = unlocked ? '#f5db8c' : '#64748b';
  const props = { size: 22, color, style: { flexShrink: 0 } };
  switch (icon) {
    case 'scroll': return <ScrollText {...props} />;
    case 'sparkles': return <Sparkles {...props} />;
    case 'flame': return <Flame {...props} />;
    case 'book': return <BookOpen {...props} />;
    case 'compass': return <Compass {...props} />;
    case 'shield': return <Shield {...props} />;
    case 'hourglass': return <Hourglass {...props} />;
    case 'crown': return <Crown {...props} />;
    default: return <Award {...props} />;
  }
}

export function AchievementToastStack({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((id) => {
        const ach = ACHIEVEMENTS.find((a) => a.id === id);
        if (!ach) return null;
        return (
          <div key={id} className="achievement-toast">
            <AchievementIcon icon={ach.icon} unlocked />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f5db8c', fontWeight: 700 }}>
                Conquista Desbloqueada!
              </div>
              <div style={{ fontWeight: 700, color: '#fffaf0', fontSize: '0.94rem' }}>{ach.title}</div>
              <div style={{ fontSize: '0.8rem', color: '#d6d3d1' }}>{ach.description}</div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(id)}
              aria-label="Fechar notificação"
              style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: 2 }}
            >
              <X size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default function AchievementsModal({ isOpen, unlockedIds = [], onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ach-modal-title" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="ach-modal-title" className="display-title" style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={22} /> Sala de Troféus ({unlockedIds.length}/{ACHIEVEMENTS.length})
          </h2>
          <button type="button" className="hud-btn" onClick={onClose} aria-label="Fechar conquistas">
            <X size={18} />
          </button>
        </div>

        <div className="achievement-grid">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = unlockedIds.includes(ach.id);
            return (
              <div key={ach.id} className={`achievement-card ${unlocked ? '' : 'locked'}`}>
                <div style={{ marginTop: 2 }}>
                  {unlocked ? <AchievementIcon icon={ach.icon} unlocked /> : <Lock size={20} color="#64748b" />}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: unlocked ? '#f5db8c' : '#94a3b8', fontSize: '0.92rem' }}>
                    {ach.title}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {ach.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
