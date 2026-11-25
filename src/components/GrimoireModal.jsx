import { useState } from 'react';
import { BookOpen, X } from 'lucide-react';

export default function GrimoireModal({ isOpen, onClose }) {
  const [tab, setTab] = useState('campanha');

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="grimoire-title" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="grimoire-title" className="display-title" style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <BookOpen size={22} /> Grimório de Fórmulas de Hogwarts
          </h2>
          <button type="button" className="hud-btn" onClick={onClose} aria-label="Fechar Grimório">
            <X size={18} />
          </button>
        </div>

        <div role="tablist" aria-label="Seções do Grimório" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'campanha'}
            className={`chart-toggle ${tab === 'campanha' ? 'active' : ''}`}
            onClick={() => setTab('campanha')}
          >
            PG, Exponenciais e Logaritmos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'aulas'}
            className={`chart-toggle ${tab === 'aulas' ? 'active' : ''}`}
            onClick={() => setTab('aulas')}
          >
            Poções, DCAT e Aritmancia (Base)
          </button>
        </div>

        {tab === 'campanha' ? (
          <div style={{ display: 'grid', gap: 14 }}>
            <section className="parchment-panel">
              <div className="parchment-label">Capítulo 1 — Progressão Geométrica (PG)</div>
              <p style={{ margin: '6px 0 8px' }}>
                Uma sequência é uma <strong>PG</strong> quando cada termo (a partir do 2º) é obtido multiplicando o anterior por uma constante chamada <strong>razão (q)</strong>.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                <span className="math-code">q = a₂ ÷ a₁</span>
                <span className="math-code">aₙ = a₁ · q^(n − 1)</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                <strong>Exemplo:</strong> Em <span className="math-code">2, 4, 8, 16...</span> temos{' '}
                <span className="math-code">a₁ = 2</span> e <span className="math-code">q = 2</span>. O 6º termo é{' '}
                <span className="math-code">a₆ = 2 · 2^(6−1) = 2 · 32 = 64</span>.
              </p>
            </section>

            <section className="parchment-panel">
              <div className="parchment-label">Capítulo 2 — Função Exponencial</div>
              <p style={{ margin: '6px 0 8px' }}>
                Modela fenômenos em que uma quantidade se multiplica por um fator fixo a cada unidade de tempo (com <span className="math-code">b &gt; 0</span> e <span className="math-code">b ≠ 1</span>).
              </p>
              <div style={{ marginBottom: 8 }}>
                <span className="math-code">f(x) = a · b^x</span>
              </div>
              <ul style={{ margin: '0 0 8px', paddingLeft: 20, fontSize: '0.92rem' }}>
                <li><strong>a</strong> = valor inicial quando <span className="math-code">x = 0</span> (pois <span className="math-code">b⁰ = 1</span>).</li>
                <li><strong>b</strong> = base (fator multiplicativo). Se <span className="math-code">b &gt; 1</span> cresce acelerando; se <span className="math-code">0 &lt; b &lt; 1</span> decai.</li>
                <li><strong>Atenção:</strong> resolva SEMPRE a potência <span className="math-code">b^x</span> antes de multiplicar por <span className="math-code">a</span>!</li>
              </ul>
            </section>

            <section className="parchment-panel">
              <div className="parchment-label">Capítulo 3 (Bônus) — Logaritmos</div>
              <p style={{ margin: '6px 0 8px' }}>
                O <strong>logaritmo</strong> é a operação inversa da exponencial — perfeito para descobrir o <strong>tempo (expoente)</strong> necessário para alcançar um nível de poder!
              </p>
              <div style={{ marginBottom: 8 }}>
                <span className="math-code">b^x = y  ⇔  x = log_b(y)</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                <strong>Exemplo:</strong> Se <span className="math-code">2^t = 64</span>, então{' '}
                <span className="math-code">t = log₂(64) = 6</span>, porque <span className="math-code">2⁶ = 64</span>.
              </p>
            </section>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            <section className="parchment-panel">
              <div className="parchment-label">Sala de Poções — Frações e Porcentagem</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <span className="math-code">(a/b) de N = (N ÷ b) × a</span>
                <span className="math-code">p% de V = (p × V) ÷ 100</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Para somar frações de denominadores diferentes (<span className="math-code">1/3 + 1/4</span>), iguale os denominadores pelo MMC (<span className="math-code">4/12 + 3/12 = 7/12</span>).
              </p>
            </section>

            <section className="parchment-panel">
              <div className="parchment-label">Defesa (DCAT) — Equações de 1º Grau e Expressões</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <span className="math-code">ax + b = c  ⇒  x = (c − b) ÷ a</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                <strong>Ordem nas expressões:</strong> 1º Parênteses → 2º Potências e Raízes → 3º Multiplicação e Divisão → 4º Adição e Subtração.
              </p>
            </section>

            <section className="parchment-panel">
              <div className="parchment-label">Câmara Secreta — Potenciação e Radiciação</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                <span className="math-code">b^m · b^n = b^(m + n)</span>
                <span className="math-code">b^m ÷ b^n = b^(m − n)</span>
                <span className="math-code">√N = r  ⇔  r² = N</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Lembre-se: em <span className="math-code">√A + √B</span> extraímos cada raiz separadamente antes de somar!
              </p>
            </section>
          </div>
        )}

        <div style={{ marginTop: 18, textAlign: 'right' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Entendi, voltar à missão
          </button>
        </div>
      </div>
    </div>
  );
}
