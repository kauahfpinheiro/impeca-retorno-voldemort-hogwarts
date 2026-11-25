import { useState } from 'react';
import { ArrowLeft, ArrowRight, FastForward, ScrollText } from 'lucide-react';
import { HOGWARTS_HOUSES, getIntroScenes } from '../../data/story.js';
import { ChapterIllustration } from '../illustrations/ChapterBackdrops.jsx';

export default function IntroScreen({ progress, onFinishIntro }) {
  const house = HOGWARTS_HOUSES.find((h) => h.id === progress.houseId) || HOGWARTS_HOUSES[0];
  const scenes = getIntroScenes(progress.playerName, house.name);
  const [index, setIndex] = useState(0);

  const scene = scenes[index];
  const isLast = index === scenes.length - 1;

  return (
    <section className="intro-container animate-magic-pop">
      <div className="magic-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
          <span className="skill-chip">
            <ScrollText size={14} /> Prólogo • Cena {index + 1} de {scenes.length}
          </span>
          <button type="button" className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.82rem' }} onClick={onFinishIntro}>
            <FastForward size={14} /> Pular introdução
          </button>
        </div>

        <div className="intro-scene-art">
          <ChapterIllustration type={scene.illustration} height={185} />
        </div>

        <div className="parchment-panel">
          <div className="parchment-label">{scene.location}</div>
          <h2 style={{ margin: '2px 0 10px', fontFamily: 'var(--font-display)', fontSize: '1.22rem', color: '#4f101a' }}>
            {scene.speaker}
          </h2>
          <p className="narrative-text" style={{ margin: '0 0 12px' }}>
            {scene.text}
          </p>
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 8,
              background: 'rgba(127, 29, 45, 0.1)',
              borderLeft: '4px solid #7f1d2d',
              fontSize: '0.94rem',
              fontWeight: 600,
              color: '#3c160c',
            }}
          >
            {scene.highlight}
          </div>
        </div>

        <div className="scene-dots" role="tablist" aria-label="Cenas da introdução">
          {scenes.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Cena ${i + 1}`}
              className={`scene-dot ${i === index ? 'active' : ''}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={16} /> Anterior
          </button>

          {isLast ? (
            <button type="button" className="btn btn-primary" onClick={onFinishIntro}>
              Abrir Mapa da Jornada <ArrowRight size={17} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setIndex((i) => i + 1)}>
              Continuar história <ArrowRight size={17} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
