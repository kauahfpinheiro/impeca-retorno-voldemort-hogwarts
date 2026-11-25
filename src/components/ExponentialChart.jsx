import { useState } from 'react';
import { Activity, TrendingUp } from 'lucide-react';

export default function ExponentialChart({ visual }) {
  const isBattle = visual?.type === 'battle-chart';
  const [showLinear, setShowLinear] = useState(false);
  const [showDeltas, setShowDeltas] = useState(true);
  const [selectedX, setSelectedX] = useState(isBattle ? 3 : 5);

  if (isBattle) {
    const points = visual.points || [];
    const width = 560;
    const height = 250;
    const pad = { top: 24, right: 26, bottom: 38, left: 52 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxY = 850;
    const maxT = 4;

    const sx = (t) => pad.left + (t / maxT) * plotW;
    const sy = (y) => pad.top + plotH - (y / maxY) * plotH;

    const expPath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.t).toFixed(1)} ${sy(p.v).toFixed(1)}`)
      .join(' ');
    const linPath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.t).toFixed(1)} ${sy(p.c).toFixed(1)}`)
      .join(' ');

    const active = points.find((p) => p.t === selectedX) || points[0];

    return (
      <div className="chart-card" role="region" aria-label={visual.title}>
        <div className="chart-header">
          <strong style={{ color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Activity size={16} /> {visual.title}
          </strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Clique nos pontos t = 0..4 para comparar
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Grid lines */}
          {[0, 200, 400, 600, 800].map((val) => (
            <g key={val}>
              <line
                x1={pad.left}
                y1={sy(val)}
                x2={width - pad.right}
                y2={sy(val)}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="3 4"
              />
              <text x={pad.left - 8} y={sy(val) + 4} textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono">
                {val}
              </text>
            </g>
          ))}

          {/* Axes */}
          <line x1={pad.left} y1={pad.top} x2={pad.left} y2={height - pad.bottom} stroke="#64748b" strokeWidth="1.5" />
          <line x1={pad.left} y1={height - pad.bottom} x2={width - pad.right} y2={height - pad.bottom} stroke="#64748b" strokeWidth="1.5" />

          {/* Linear shield curve */}
          <path d={linPath} fill="none" stroke="#f5db8c" strokeWidth="2.6" strokeDasharray="6 4" />
          {/* Exponential Voldemort curve */}
          <path d={expPath} fill="none" stroke="#34d399" strokeWidth="3.2" />

          {/* Interactive points */}
          {points.map((p) => {
            const isSel = p.t === selectedX;
            return (
              <g
                key={p.t}
                onClick={() => setSelectedX(p.t)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedX(p.t);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Minuto t=${p.t}: Voldemort ${p.v}, Escudo Linear ${p.c}`}
                style={{ cursor: 'pointer' }}
              >
                {isSel && (
                  <line
                    x1={sx(p.t)}
                    y1={pad.top}
                    x2={sx(p.t)}
                    y2={height - pad.bottom}
                    stroke="rgba(245, 219, 140, 0.35)"
                    strokeWidth="2"
                  />
                )}
                <circle cx={sx(p.t)} cy={sy(p.c)} r={isSel ? 6.5 : 4.5} fill="#f5db8c" stroke="#0c1324" strokeWidth="2" />
                <circle cx={sx(p.t)} cy={sy(p.v)} r={isSel ? 7 : 5} fill="#34d399" stroke="#041511" strokeWidth="2" />
                <text
                  x={sx(p.t)}
                  y={height - pad.bottom + 18}
                  textAnchor="middle"
                  fill={isSel ? '#f5db8c' : '#cbd5e1'}
                  fontSize="12"
                  fontWeight={isSel ? '700' : '500'}
                  fontFamily="JetBrains Mono"
                >
                  t={p.t}
                </text>
              </g>
            );
          })}

          {/* Legend */}
          <g transform={`translate(${pad.left + 12}, ${pad.top + 6})`}>
            <line x1="0" y1="6" x2="22" y2="6" stroke="#34d399" strokeWidth="3" />
            <text x="28" y="10" fill="#d1fae5" fontSize="11">V(t) = 10 · 3^t (Voldemort)</text>
            <line x1="0" y1="24" x2="22" y2="24" stroke="#f5db8c" strokeWidth="2.5" strokeDasharray="5 3" />
            <text x="28" y="28" fill="#fef3c7" fontSize="11">C(t) = 90t + 10 (Escudo Linear)</text>
          </g>
        </svg>

        <div className="chart-readout">
          <span>
            Instante <strong className="math-code">t = {active.t} min</strong>:
          </span>
          <span style={{ color: '#6ee7b7' }}>
            Voldemort <strong>V({active.t}) = {active.v}</strong>
          </span>
          <span style={{ color: '#fde68a' }}>
            Escudo <strong>C({active.t}) = {active.c}</strong>
          </span>
          <span style={{ fontWeight: 700, color: active.v > active.c ? '#f87171' : '#86efac' }}>
            {active.v > active.c
              ? 'Exponencial ultrapassou!'
              : active.v === active.c
                ? 'Empate inicial'
                : 'Escudo linear ainda vence'}
          </span>
        </div>
      </div>
    );
  }

  // Standard Chapter 2 Interactive Exponential Chart
  const a = visual?.a ?? 5;
  const b = visual?.b ?? 2;
  const xMax = visual?.xMax ?? 6;
  const width = 580;
  const height = 270;
  const pad = { top: 26, right: 28, bottom: 42, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const evalExp = (x) => a * Math.pow(b, x);
  const maxY = Math.ceil((evalExp(xMax) * 1.1) / 20) * 20;

  const sx = (x) => pad.left + (x / xMax) * plotW;
  const sy = (y) => pad.top + plotH - (y / maxY) * plotH;

  // Smooth curve sampling
  const smoothSamples = [];
  for (let i = 0; i <= 60; i++) {
    const x = (i / 60) * xMax;
    smoothSamples.push({ x, y: evalExp(x) });
  }
  const curvePath = smoothSamples
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.x).toFixed(1)} ${sy(pt.y).toFixed(1)}`)
    .join(' ');
  const areaPath = `${curvePath} L ${sx(xMax).toFixed(1)} ${(height - pad.bottom).toFixed(1)} L ${sx(0).toFixed(1)} ${(height - pad.bottom).toFixed(1)} Z`;

  // Linear reference starting with initial step slope (matching x=0 to x=1 or gentle linear growth)
  const linearSlope = (evalExp(2) - evalExp(0)) / 2;
  const linearVal = (x) => a + linearSlope * x;

  const integerPoints = Array.from({ length: xMax + 1 }, (_, x) => ({
    x,
    y: evalExp(x),
    delta: x > 0 ? evalExp(x) - evalExp(x - 1) : 0,
  }));

  const currentPt = integerPoints[selectedX] || integerPoints[0];
  const yTicks = [0, 80, 160, 240, 320].filter((v) => v <= maxY);

  return (
    <div className="chart-card" role="region" aria-label={visual?.title || 'Gráfico Exponencial Interativo'}>
      <div className="chart-header">
        <div>
          <strong style={{ color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <TrendingUp size={16} /> {visual?.title || 'Evolução do Poder'}
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Clique ou use Tab nos pontos da curva para inspecionar os valores exatos.
          </div>
        </div>
        <div className="chart-controls">
          <button
            type="button"
            className={`chart-toggle ${showDeltas ? 'active' : ''}`}
            onClick={() => setShowDeltas((s) => !s)}
          >
            {showDeltas ? 'Ocultar fases' : 'Mostrar fases'}
          </button>
          {visual?.showLinearComparison && (
            <button
              type="button"
              className={`chart-toggle ${showLinear ? 'active' : ''}`}
              onClick={() => setShowLinear((s) => !s)}
            >
              {showLinear ? 'Ocultar reta linear' : 'Comparar com linear'}
            </button>
          )}
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        <defs>
          <linearGradient id="expAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Phase regions */}
        {showDeltas && (
          <g opacity="0.9">
            <rect x={sx(0)} y={pad.top} width={sx(2) - sx(0)} height={plotH} fill="rgba(59, 130, 246, 0.08)" />
            <rect x={sx(2)} y={pad.top} width={sx(4) - sx(2)} height={plotH} fill="rgba(212, 175, 55, 0.08)" />
            <rect x={sx(4)} y={pad.top} width={sx(6) - sx(4)} height={plotH} fill="rgba(220, 38, 38, 0.1)" />
            <text x={(sx(0) + sx(2)) / 2} y={pad.top + 14} textAnchor="middle" fill="#93c5fd" fontSize="10" fontWeight="600">
              Crescimento inicial
            </text>
            <text x={(sx(2) + sx(4)) / 2} y={pad.top + 14} textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="600">
              Aceleração
            </text>
            <text x={(sx(4) + sx(6)) / 2} y={pad.top + 14} textAnchor="middle" fill="#fca5a5" fontSize="10" fontWeight="600">
              Salto exponencial
            </text>
          </g>
        )}

        {/* Horizontal Grid */}
        {yTicks.map((val) => (
          <g key={val}>
            <line
              x1={pad.left}
              y1={sy(val)}
              x2={width - pad.right}
              y2={sy(val)}
              stroke="rgba(255,255,255,0.1)"
              strokeDasharray="3 4"
            />
            <text x={pad.left - 8} y={sy(val) + 4} textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="JetBrains Mono">
              {val}
            </text>
          </g>
        ))}

        {/* Axes */}
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={height - pad.bottom} stroke="#64748b" strokeWidth="1.6" />
        <line x1={pad.left} y1={height - pad.bottom} x2={width - pad.right} y2={height - pad.bottom} stroke="#64748b" strokeWidth="1.6" />
        <text x={width / 2} y={height - 6} textAnchor="middle" fill="#94a3b8" fontSize="11">
          Tempo x (horas)
        </text>

        {/* Area & Exponential Curve */}
        <path d={areaPath} fill="url(#expAreaGrad)" />
        <path d={curvePath} fill="none" stroke="#f5db8c" strokeWidth="3.2" strokeLinecap="round" />

        {/* Optional Linear Comparison */}
        {showLinear && (
          <g>
            <line
              x1={sx(0)}
              y1={sy(linearVal(0))}
              x2={sx(xMax)}
              y2={sy(linearVal(xMax))}
              stroke="#60a5fa"
              strokeWidth="2.4"
              strokeDasharray="6 4"
            />
            <text
              x={sx(xMax) - 4}
              y={sy(linearVal(xMax)) + 16}
              textAnchor="end"
              fill="#93c5fd"
              fontSize="10.5"
              fontWeight="600"
            >
              Crescimento linear (constante)
            </text>
          </g>
        )}

        {/* Highlighted range if any */}
        {visual?.highlightRange && (
          <line
            x1={sx(visual.highlightRange[0])}
            y1={sy(evalExp(visual.highlightRange[0]))}
            x2={sx(visual.highlightRange[1])}
            y2={sy(evalExp(visual.highlightRange[1]))}
            stroke="#f87171"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        )}

        {/* Interactive Points */}
        {integerPoints.map((pt) => {
          const isSel = pt.x === selectedX;
          return (
            <g
              key={pt.x}
              onClick={() => setSelectedX(pt.x)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedX(pt.x);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Hora x=${pt.x}, energia E(${pt.x})=${pt.y}`}
              style={{ cursor: 'pointer' }}
            >
              {isSel && (
                <>
                  <line
                    x1={sx(pt.x)}
                    y1={sy(pt.y)}
                    x2={sx(pt.x)}
                    y2={height - pad.bottom}
                    stroke="rgba(245,219,140,0.45)"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={pad.left}
                    y1={sy(pt.y)}
                    x2={sx(pt.x)}
                    y2={sy(pt.y)}
                    stroke="rgba(245,219,140,0.45)"
                    strokeDasharray="3 3"
                  />
                  <circle cx={sx(pt.x)} cy={sy(pt.y)} r="12" fill="rgba(245,219,140,0.22)" />
                </>
              )}
              <circle
                cx={sx(pt.x)}
                cy={sy(pt.y)}
                r="18"
                fill="transparent"
              />
              <circle
                cx={sx(pt.x)}
                cy={sy(pt.y)}
                r={isSel ? 6.5 : 4.8}
                fill={isSel ? '#fde047' : '#d4af37'}
                stroke="#0a1020"
                strokeWidth="2"
              />
              <text
                x={sx(pt.x)}
                y={sy(pt.y) - 10}
                textAnchor="middle"
                fill={isSel ? '#fef08a' : '#e2e8f0'}
                fontSize={isSel ? '12' : '10.5'}
                fontWeight="700"
                fontFamily="JetBrains Mono"
              >
                {pt.y}
              </text>
              <text
                x={sx(pt.x)}
                y={height - pad.bottom + 18}
                textAnchor="middle"
                fill={isSel ? '#f5db8c' : '#cbd5e1'}
                fontSize="11.5"
                fontWeight={isSel ? '700' : '500'}
                fontFamily="JetBrains Mono"
              >
                {pt.x}h
              </text>
            </g>
          );
        })}
      </svg>

      {/* Live Point Inspector */}
      <div className="chart-readout">
        <div>
          Ponto selecionado: <span className="math-code">x = {currentPt.x}h</span> →{' '}
          <strong style={{ color: 'var(--gold-bright)' }}>E({currentPt.x}) = {currentPt.y} unidades</strong>
        </div>
        <div style={{ color: 'var(--text-secondary)' }}>
          {currentPt.x === 0 ? (
            <>Valor inicial (a = {a})</>
          ) : (
            <>
              Aumento na última hora: <strong style={{ color: '#fca5a5' }}>+{currentPt.delta} unidades</strong> (×{b})
            </>
          )}
        </div>
      </div>
    </div>
  );
}
